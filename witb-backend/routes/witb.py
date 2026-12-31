"""WITB routes following CLAUDE.md O-4 (thin route handlers)."""

from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

import schemas
from custom_types import PlayerId
from dependencies import get_db
from services.witb_service import WitbService

router = APIRouter(prefix="/witb", tags=["witb"])


@router.get("/leaderboard", response_model=schemas.LeaderboardResponse)
async def get_club_leaderboard(
    category: str | None = Query(None, description="Filter by club category"),
    limit: int = Query(10, ge=1, le=50, description="Limit results per category"),
    db: AsyncSession = Depends(get_db),
):
    """Get club usage leaderboard grouped by category."""
    service = WitbService(db)
    return await service.get_club_usage_leaderboard(
        category_filter=category, limit=limit
    )


@router.get("/brand-share", response_model=schemas.BrandShareResponse)
async def get_brand_share(
    category: str | None = Query(None, description="Only count this club category"),
    db: AsyncSession = Depends(get_db),
):
    """Share of every club, ball and putter in listed bags, by brand family."""
    service = WitbService(db)
    return await service.get_brand_share(category_filter=category)


@router.get("/changes", response_model=schemas.BagChangesResponse)
async def get_bag_changes(
    since: datetime | None = Query(
        None, description="Only return changes detected at or after this timestamp"
    ),
    limit: int = Query(50, ge=1, le=200, description="Max number of changes to return"),
    player_id: UUID | None = Query(None, description="Only one player's changes"),
    db: AsyncSession = Depends(get_db),
):
    """Get the weekly bag-change feed (newest first)."""
    service = WitbService(db)
    return await service.get_recent_changes(
        since=since, limit=limit, player_id=PlayerId(player_id) if player_id else None
    )


@router.get("/brands", response_model=schemas.BrandResponse)
async def get_brands(
    db: AsyncSession = Depends(get_db),
):
    """Get all unique brand names from database and static list."""
    service = WitbService(db)
    return await service.get_brands()
