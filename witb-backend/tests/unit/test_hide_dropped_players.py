"""Players who dropped out of the OWGR top 50 stay in the database but are hidden.

The weekly update clears a dropout's ranking and keeps their row, bag, change
history and favorites. Player lists and club usage stats should only count
players who are currently ranked, so dropouts don't show up on the site.
"""

import models
from repositories.player_repository import PlayerRepository
from repositories.witb_repository import WITBRepository


async def _seed(db_session):
    ranked = models.Player(name="Scottie Scheffler", tour="OGWR", ranking=1)
    dropped = models.Player(name="Rickie Fowler", tour="OGWR", ranking=None)
    other_tour = models.Player(name="Nelly Korda", tour="LPGA Tour", ranking=None)
    db_session.add_all([ranked, dropped, other_tour])
    await db_session.flush()
    db_session.add_all(
        [
            models.WITBItem(
                player_id=ranked.id, category="Driver", brand="TaylorMade", model="Qi35"
            ),
            models.WITBItem(
                player_id=dropped.id, category="Driver", brand="Cobra", model="DS-ADAPT"
            ),
        ]
    )
    await db_session.commit()
    return ranked, dropped, other_tour


class TestPlayerListHidesDropouts:
    async def test_ogwr_list_only_has_ranked_players(self, db_session):
        ranked, dropped, _ = await _seed(db_session)

        players, total = await PlayerRepository(db_session).get_players_paginated(
            0, 50, "OGWR"
        )

        assert [p.id for p in players] == [ranked.id]
        assert total == 1

    async def test_all_tours_list_hides_dropouts_but_keeps_other_tours(
        self, db_session
    ):
        ranked, dropped, other_tour = await _seed(db_session)

        players, total = await PlayerRepository(db_session).get_players_paginated(0, 50)

        ids = {p.id for p in players}
        assert ids == {ranked.id, other_tour.id}
        assert total == 2

    async def test_dropout_can_still_be_opened_by_id(self, db_session):
        """Favorites and links point at dropouts, so lookups by id still work."""
        _, dropped, _ = await _seed(db_session)

        player = await PlayerRepository(db_session).get_player_by_id(dropped.id)

        assert player is not None


class TestClubLeaderboardIgnoresDropouts:
    async def test_dropout_bag_is_not_counted(self, db_session):
        await _seed(db_session)

        board = await WITBRepository(db_session).get_club_usage_leaderboard()

        assert [(c["brand"], c["count"]) for c in board["Driver"]] == [
            ("TaylorMade", 1)
        ]
        assert board["Driver"][0]["percentage"] == 100.0
