"""Player page data: saved results and bag value (CLAUDE.md O-4)."""

import json
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

import models
import schemas
from custom_types import PlayerId
from exceptions import InvalidPlayerIdError, PlayerNotFoundError
from repositories.player_repository import PlayerRepository
from repositories.player_result_repository import PlayerResultRepository
from services import bag_value
from services.tournament_results import EventResults, match_competitors


class PlayerProfileService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.results = PlayerResultRepository(db)
        self.players = PlayerRepository(db)

    async def get_results(
        self, player_id: str, limit: int
    ) -> schemas.PlayerResultsResponse:
        player_uuid, _ = await self._get_player(player_id)
        rows = await self.results.get_recent_for_player(player_uuid, limit)
        return schemas.PlayerResultsResponse(
            results=[_to_result_out(row) for row in rows],
            tracking_since=await self.results.get_first_saved_date(),
        )

    async def get_bag_value(self, player_id: str) -> schemas.BagValueResponse:
        player_uuid, player = await self._get_player(player_id)
        clubs = [
            (str(item.category or ""), str(item.brand or ""), str(item.model or ""))
            for item in player.witb_items
        ]
        return await bag_value.get_bag_value(self.db, str(player_uuid), clubs)

    async def save_event(self, event: EventResults) -> int:
        players = await self.results.get_player_names()
        matched = match_competitors(event.competitors, players)
        return await self.results.replace_event_results(event, matched)

    async def _get_player(self, player_id: str) -> tuple[PlayerId, models.Player]:
        try:
            player_uuid = UUID(player_id)
        except ValueError:
            raise InvalidPlayerIdError(player_id) from None
        player = await self.players.get_player_by_id(PlayerId(player_uuid))
        if not player:
            raise PlayerNotFoundError(player_id)
        return PlayerId(player_uuid), player


def _to_result_out(row: models.PlayerResult) -> schemas.PlayerResultOut:
    return schemas.PlayerResultOut.model_validate(
        {
            "event_id": row.event_id,
            "event_name": row.event_name,
            "start_date": row.start_date,
            "course": row.course,
            "position": row.position,
            "to_par": row.to_par,
            "total_strokes": row.total_strokes,
            "rounds": json.loads(str(row.rounds_json or "[]")),
        }
    )
