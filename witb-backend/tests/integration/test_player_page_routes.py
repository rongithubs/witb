"""Integration tests for the player page endpoints (CLAUDE.md T-2)."""

import json
from datetime import date
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession

import models
import schemas
from services import bag_value
from services.player_profile_service import PlayerProfileService
from services.tournament_results import CompetitorResult, EventResults, RoundScore

UNKNOWN_PLAYER = "00000000-0000-0000-0000-000000000000"


async def seed_player(
    db: AsyncSession, name: str = "Scottie Scheffler"
) -> models.Player:
    player = models.Player(name=name, tour="OGWR", ranking=1)
    db.add(player)
    await db.flush()
    return player


class TestPlayerResults:
    @pytest.mark.asyncio
    async def test_returns_saved_results_newest_first_with_rounds(
        self, client: TestClient, db_session: AsyncSession
    ):
        player = await seed_player(db_session)
        rounds = [{"number": 1, "strokes": 65, "front": 32, "back": 33}]
        for event_id, day, position in [
            ("e1", date(2026, 11, 16), "2"),
            ("e2", date(2026, 12, 14), "1"),
        ]:
            db_session.add(
                models.PlayerResult(
                    player_id=player.id,
                    event_id=event_id,
                    event_name=f"Event {event_id}",
                    start_date=day,
                    course="Albany",
                    position=position,
                    to_par=-21,
                    total_strokes=267,
                    rounds_json=json.dumps(rounds),
                )
            )
        await db_session.commit()

        data = client.get(f"/players/{player.id}/results").json()

        assert [
            (r["event_id"], r["position"], r["rounds"]) for r in data["results"]
        ] == [
            ("e2", "1", rounds),
            ("e1", "2", rounds),
        ]

    @pytest.mark.asyncio
    async def test_is_empty_before_anything_is_saved(
        self, client: TestClient, db_session: AsyncSession
    ):
        player = await seed_player(db_session)
        await db_session.commit()

        assert client.get(f"/players/{player.id}/results").json() == {
            "results": [],
            "tracking_since": None,
        }

    @pytest.mark.parametrize(
        ("player_id", "status"), [("not-a-uuid", 400), (UNKNOWN_PLAYER, 404)]
    )
    def test_rejects_bad_or_unknown_players(
        self, client: TestClient, db_session: AsyncSession, player_id, status
    ):
        assert client.get(f"/players/{player_id}/results").status_code == status


class TestSaveEvent:
    @pytest.mark.asyncio
    async def test_saves_only_our_players_and_a_second_save_replaces_the_first(
        self, db_session: AsyncSession
    ):
        player = await seed_player(db_session, "Ludvig Aberg")
        await db_session.commit()
        aberg = CompetitorResult(
            name="Ludvig Åberg",
            position="T4",
            to_par=-12,
            total_strokes=276,
            rounds=[RoundScore(number=1, strokes=68, front=34, back=34)],
        )
        stranger = CompetitorResult(
            name="Club Pro", position="60", to_par=5, total_strokes=None
        )
        event = EventResults(
            "e9", "Sample Open", date(2026, 12, 7), "Sample Links", [aberg, stranger]
        )

        service = PlayerProfileService(db_session)
        saved = [await service.save_event(event), await service.save_event(event)]
        results = await service.get_results(str(player.id), limit=5)

        assert (
            saved,
            [(r.event_id, r.position, r.course) for r in results.results],
        ) == (
            [1, 1],
            [("e9", "T4", "Sample Links")],
        )


class TestBagValue:
    @pytest.mark.asyncio
    async def test_prices_clubs_skips_the_ball_and_counts_clubs_without_listings(
        self, client: TestClient, db_session: AsyncSession
    ):
        player = await seed_player(db_session, "Bag Value Player")
        for category, model in [
            ("Driver", "Qi10"),
            ("Putter", "Spider Tour X"),
            ("Ball", "Pro V1"),
        ]:
            db_session.add(
                models.WITBItem(
                    player_id=player.id,
                    category=category,
                    brand="TaylorMade",
                    model=model,
                )
            )
        await db_session.commit()

        def listing(price: float) -> schemas.EBayProduct:
            return schemas.EBayProduct(
                product_id=str(price),
                title="t",
                listing_url="https://www.ebay.com/itm/1",
                listing_type="FixedPrice",
                price_info=schemas.EBayPriceInfo(current_price=price, condition="Used"),
            )

        async def fake_search(
            _self, request: schemas.EBaySearchRequest
        ) -> schemas.EBaySearchResponse:
            products = (
                [listing(219.0), listing(189.5), listing(199.0)]
                if request.model == "Qi10"
                else []
            )
            return schemas.EBaySearchResponse(
                products=products,
                total_found=len(products),
                page=1,
                per_page=50,
                search_query="",
            )

        bag_value._cache.clear()
        with patch("services.bag_value.EBayService.search_golf_equipment", fake_search):
            data = client.get(f"/players/{player.id}/bag-value").json()

        assert (
            data["total"],
            data["priced_count"],
            data["item_count"],
            [i["model"] for i in data["items"]],
        ) == (
            199.0,
            1,
            2,
            ["Qi10", "Spider Tour X"],
        )


class TestChangesForOnePlayer:
    @pytest.mark.asyncio
    async def test_player_id_filter_returns_only_that_players_changes(
        self, client: TestClient, db_session: AsyncSession
    ):
        scheffler = await seed_player(db_session)
        other = await seed_player(db_session, "Rory McIlroy")
        for player, model in [(scheffler, "Spider Tour X"), (other, "Qi10")]:
            db_session.add(
                models.WITBChange(
                    player_id=player.id,
                    category="Putter",
                    change_type="added",
                    new_brand="TaylorMade",
                    new_model=model,
                )
            )
        await db_session.commit()

        data = client.get(f"/witb/changes?player_id={scheffler.id}").json()

        assert [c["new_model"] for c in data["changes"]] == ["Spider Tour X"]
