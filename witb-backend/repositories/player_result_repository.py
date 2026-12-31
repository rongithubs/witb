"""Database access for saved player results (CLAUDE.md D-4)."""

import json
from datetime import date
from typing import Any

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

import models
from custom_types import PlayerId
from services.tournament_results import CompetitorResult, EventResults


class PlayerResultRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_player_names(self) -> list[tuple[PlayerId, str]]:
        rows: list[Any] = list(
            (await self.db.execute(select(models.Player.id, models.Player.name))).all()
        )
        return [(PlayerId(row[0]), str(row[1])) for row in rows]

    async def replace_event_results(
        self, event: EventResults, matched: list[tuple[PlayerId, CompetitorResult]]
    ) -> int:
        """Save one event's results for our players, replacing any earlier save."""
        player_ids = [player_id for player_id, _ in matched]
        if player_ids:
            await self.db.execute(
                delete(models.PlayerResult).where(
                    models.PlayerResult.event_id == event.event_id,
                    models.PlayerResult.player_id.in_(player_ids),
                )
            )
        for player_id, competitor in matched:
            self.db.add(
                models.PlayerResult(
                    player_id=player_id,
                    event_id=event.event_id,
                    event_name=event.name,
                    start_date=event.start_date,
                    course=event.course,
                    position=competitor.position,
                    to_par=competitor.to_par,
                    total_strokes=competitor.total_strokes,
                    rounds_json=json.dumps(
                        [
                            {
                                "number": r.number,
                                "strokes": r.strokes,
                                "front": r.front,
                                "back": r.back,
                            }
                            for r in competitor.rounds
                        ]
                    ),
                )
            )
        await self.db.commit()
        return len(matched)

    async def get_recent_for_player(
        self, player_id: PlayerId, limit: int
    ) -> list[models.PlayerResult]:
        result = await self.db.execute(
            select(models.PlayerResult)
            .where(models.PlayerResult.player_id == player_id)
            .order_by(models.PlayerResult.start_date.desc().nullslast())
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_first_saved_date(self) -> date | None:
        first = await self.db.scalar(select(func.min(models.PlayerResult.saved_at)))
        return first.date() if first else None
