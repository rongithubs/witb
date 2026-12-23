"""Small in-place schema upgrades that create_all cannot make on existing tables."""

from sqlalchemy import inspect, text
from sqlalchemy.ext.asyncio import AsyncConnection


async def ensure_previous_ranking_column(conn: AsyncConnection) -> bool:
    """Add players.previous_ranking if missing, seeded with today's ranking.

    Seeding with the current ranking means nobody shows a movement arrow or a
    New marker until the next weekly refresh records a real change.
    Returns True when the column was added by this call.
    """
    columns = await conn.run_sync(
        lambda sync_conn: {c["name"] for c in inspect(sync_conn).get_columns("players")}
    )
    if "previous_ranking" in columns:
        return False
    await conn.execute(text("ALTER TABLE players ADD COLUMN previous_ranking INTEGER"))
    await conn.execute(text("UPDATE players SET previous_ranking = ranking"))
    return True
