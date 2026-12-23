"""Unit tests for OWGR player sync helpers following CLAUDE.md T-1 and T-3."""

from datetime import datetime, timedelta

import pytest

from populate_ogwr_players import normalize_player_name, starts_new_ranking_week

# The sync matches DB rows against scraped names. Any name the scraper re-cases
# differently from what is already stored would otherwise look like a brand new
# player *and* make the stored row look like it dropped out of the top 50 --
# which takes that player off the rankings. Normalising both sides prevents it.
CASE_VARIANTS = [
    ("Bryson Dechambeau", "Bryson DeChambeau"),
    ("rory mcilroy", "Rory McIlroy"),
    ("SCOTTIE SCHEFFLER", "Scottie Scheffler"),
]


class TestNormalizePlayerName:
    """Test the key used to match scraped players against stored players."""

    @pytest.mark.parametrize("stored,scraped", CASE_VARIANTS)
    def test_case_variants_share_a_key(self, stored: str, scraped: str):
        assert normalize_player_name(stored) == normalize_player_name(scraped)

    @pytest.mark.parametrize(
        "raw,expected",
        [
            ("  Jon Rahm  ", "jon rahm"),
            ("Min  Woo   Lee", "min woo lee"),
            ("J.T. Poston", "j.t. poston"),
        ],
    )
    def test_collapses_whitespace_and_lowercases(self, raw: str, expected: str):
        assert normalize_player_name(raw) == expected

    def test_accents_are_significant(self):
        """Åberg and Aberg are different keys - never silently merge players."""
        assert normalize_player_name("Ludvig Åberg") != normalize_player_name(
            "Ludvig Aberg"
        )

    @pytest.mark.parametrize("raw", ["Tommy Fleetwood", "tommy fleetwood"])
    def test_is_idempotent(self, raw: str):
        once = normalize_player_name(raw)
        assert normalize_player_name(once) == once

    def test_distinct_players_keep_distinct_keys(self):
        assert normalize_player_name("Tom Kim") != normalize_player_name("Si Woo Kim")


class TestDropOutOfRankings:
    """Players who leave the fresh top 50 keep their row, bag and history.

    Deleting them broke the weekly run: witb_changes and favorites point at
    the player row, so Postgres refused the delete and nothing was saved.
    """

    async def _seed(self, db_session):
        import uuid

        import models

        staying = models.Player(name="Scottie Scheffler", tour="OGWR", ranking=1)
        leaving = models.Player(name="Rickie Fowler", tour="OGWR", ranking=48)
        other_tour = models.Player(name="Nelly Korda", tour="LPGA Tour", ranking=2)
        db_session.add_all([staying, leaving, other_tour])
        await db_session.flush()

        user = models.User(supabase_user_id=uuid.uuid4(), email="fan@example.com")
        db_session.add(user)
        await db_session.flush()
        db_session.add_all(
            [
                models.WITBItem(player_id=leaving.id, category="Driver", brand="Cobra"),
                models.WITBChange(
                    player_id=leaving.id, category="Driver", change_type="switched"
                ),
                models.FavoritePlayer(user_id=user.id, player_id=leaving.id),
            ]
        )
        await db_session.commit()
        return staying, leaving, other_tour

    async def test_dropped_player_keeps_row_bag_history_and_favorites(self, db_session):
        from sqlalchemy import func, select

        import models
        from populate_ogwr_players import drop_out_of_rankings

        staying, leaving, _ = await self._seed(db_session)

        dropped = await drop_out_of_rankings(
            db_session, {normalize_player_name("Scottie Scheffler")}
        )
        await db_session.commit()

        assert dropped == 1
        kept = await db_session.get(models.Player, leaving.id)
        assert kept is not None
        assert kept.ranking is None
        assert kept.tour == "OGWR"
        for table in (models.WITBItem, models.WITBChange, models.FavoritePlayer):
            count = await db_session.scalar(
                select(func.count())
                .select_from(table)
                .where(table.player_id == leaving.id)
            )
            assert count == 1, table.__tablename__

    async def test_players_still_ranked_and_other_tours_are_untouched(self, db_session):
        import models
        from populate_ogwr_players import drop_out_of_rankings

        staying, _, other_tour = await self._seed(db_session)

        await drop_out_of_rankings(
            db_session, {normalize_player_name("Scottie Scheffler")}
        )
        await db_session.commit()

        assert (await db_session.get(models.Player, staying.id)).ranking == 1
        assert (await db_session.get(models.Player, other_tour.id)).ranking == 2

    async def test_already_unranked_player_is_not_counted_again(self, db_session):
        from populate_ogwr_players import drop_out_of_rankings

        await self._seed(db_session)
        fresh = {normalize_player_name("Scottie Scheffler")}

        await drop_out_of_rankings(db_session, fresh)
        await db_session.commit()

        assert await drop_out_of_rankings(db_session, fresh) == 0


REFRESH_TIME = datetime(2026, 12, 28, 6, 0)


class TestStartsNewRankingWeek:
    @pytest.mark.parametrize(
        ("days_since", "expected"),
        [(0, False), (2, False), (4.9, False), (5, True), (7, True), (30, True)],
    )
    def test_reruns_inside_five_days_keep_the_baseline(
        self, days_since: float, expected: bool
    ):
        last = REFRESH_TIME - timedelta(days=days_since)
        assert starts_new_ranking_week(last, REFRESH_TIME) is expected

    def test_first_refresh_ever_starts_a_week(self):
        assert starts_new_ranking_week(None, REFRESH_TIME) is True


class TestDropOutRecordsPreviousRanking:
    async def test_new_week_keeps_the_dropped_players_last_rank(self, db_session):
        import models
        from populate_ogwr_players import drop_out_of_rankings

        leaving = models.Player(name="Rickie Fowler", tour="OGWR", ranking=48)
        db_session.add(leaving)
        await db_session.commit()

        await drop_out_of_rankings(db_session, set(), new_week=True)
        await db_session.commit()

        kept = await db_session.get(models.Player, leaving.id)
        assert (kept.ranking, kept.previous_ranking) == (None, 48)

    async def test_same_week_rerun_leaves_previous_ranking_alone(self, db_session):
        import models
        from populate_ogwr_players import drop_out_of_rankings

        leaving = models.Player(
            name="Rickie Fowler", tour="OGWR", ranking=48, previous_ranking=45
        )
        db_session.add(leaving)
        await db_session.commit()

        await drop_out_of_rankings(db_session, set())
        await db_session.commit()

        kept = await db_session.get(models.Player, leaving.id)
        assert (kept.ranking, kept.previous_ranking) == (None, 45)
