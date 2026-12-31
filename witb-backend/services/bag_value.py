"""Estimated used value of a player's bag from current eBay listings.

The math is pure so it can be unit-tested (CLAUDE.md T-3); the async part asks
eBay once per club and keeps the answer for a few hours, since eBay's API terms
let listing data run at most six hours behind the site.
"""

import re
import time
from statistics import median
from typing import TYPE_CHECKING

import schemas
from services.bag_change import normalize_category
from services.ebay_service import EBayService

if TYPE_CHECKING:
    from sqlalchemy.ext.asyncio import AsyncSession

UNPRICED_CATEGORIES = frozenset({"ball", "grip"})
ACCESSORY = re.compile(
    r"head\s*cover|headcover|head only|shaft only|grip only|adapter|sleeve|wrench|"
    r"weight kit|\bweights?\b|\bcover\b|\btool\b",
    re.IGNORECASE,
)
IRON_SET = re.compile(r"\bset\b|\b[3-7]\s*-\s*(?:pw|p|w|aw|gw|[89])\b", re.IGNORECASE)
FLOOR_SHARE_OF_MEDIAN = 0.4
CACHE_SECONDS = 6 * 60 * 60
_cache: dict[str, tuple[float, schemas.BagValueResponse]] = {}


def is_priced_category(category: str) -> bool:
    return normalize_category(category) not in UNPRICED_CATEGORIES


def typical_used_price(
    listings: list[schemas.EBayProduct], category: str
) -> float | None:
    """Middle price of real used listings for one club.

    The cheapest listing is often a headcover, a bare head or a single iron, so
    the price is the median of used US-dollar listings for the whole club: iron
    sets when any are listed, and nothing far below the rest (usually damaged
    or partial).
    """
    used = [
        p
        for p in listings
        if p.price_info.currency == "USD"
        and not p.price_info.condition.strip().lower().startswith("new")
        and not ACCESSORY.search(p.title)
    ]
    if normalize_category(category).startswith("iron"):
        sets = [p for p in used if IRON_SET.search(p.title)]
        used = sets or used
    prices = [p.price_info.current_price for p in used]
    if not prices:
        return None
    middle = median(prices)
    kept = [price for price in prices if price >= middle * FLOOR_SHARE_OF_MEDIAN]
    return round(median(kept), 2)


def summarize_bag_value(items: list[schemas.BagValueItem]) -> schemas.BagValueResponse:
    prices = [i.used_price for i in items if i.used_price is not None]
    return schemas.BagValueResponse(
        total=round(sum(prices), 2),
        priced_count=len(prices),
        item_count=len(items),
        items=items,
    )


async def get_bag_value(
    db: "AsyncSession", player_id: str, clubs: list[tuple[str, str, str]]
) -> schemas.BagValueResponse:
    """Price each (category, brand, model) club; balls and grips are skipped."""
    cached = _cache.get(player_id)
    if cached and time.monotonic() - cached[0] < CACHE_SECONDS:
        return cached[1]

    ebay = EBayService(db)
    items: list[schemas.BagValueItem] = []
    for category, brand, model in clubs:
        if not category or not is_priced_category(category):
            continue
        try:
            found = await ebay.search_golf_equipment(
                schemas.EBaySearchRequest(
                    brand=brand,
                    model=model,
                    category=category,
                    condition=None,
                    limit=50,
                )
            )
            price = typical_used_price(found.products, category)
        except Exception:
            price = None
        items.append(
            schemas.BagValueItem(
                category=category, brand=brand, model=model, used_price=price
            )
        )

    summary = summarize_bag_value(items)
    if summary.priced_count:
        _cache[player_id] = (time.monotonic(), summary)
    return summary
