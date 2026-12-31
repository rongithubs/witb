"""Tour-wide brand share across listed players' bags."""

from collections import defaultdict

PARENT_BRANDS = {
    "scotty cameron": "Titleist",
    "vokey": "Titleist",
    "odyssey": "Callaway",
}


def brand_family(brand: str) -> str:
    """The company a brand belongs to, so putter and wedge lines count with their maker."""
    name = brand.strip()
    return PARENT_BRANDS.get(name.lower(), name)


def _is_counted(category: str, brand: str) -> bool:
    name = brand.strip()
    return (
        bool(name)
        and not name.isdigit()
        and not category.strip().lower().startswith("grip")
    )


def compute_brand_share(rows: list[tuple[str, str, str]]) -> list[dict[str, object]]:
    """Share of every club, ball and putter by brand family, from (player id, category, brand) rows."""
    pieces: dict[str, int] = defaultdict(int)
    players: dict[str, set[str]] = defaultdict(set)
    for player_id, category, brand in rows:
        if not _is_counted(category, brand):
            continue
        family = brand_family(brand)
        pieces[family] += 1
        players[family].add(player_id)

    total = sum(pieces.values())
    ordered = sorted(pieces, key=lambda family: (-pieces[family], family))
    return [
        {
            "brand": family,
            "count": pieces[family],
            "players": len(players[family]),
            "percentage": round(pieces[family] / total * 100, 1),
            "rank": rank,
        }
        for rank, family in enumerate(ordered, start=1)
    ]
