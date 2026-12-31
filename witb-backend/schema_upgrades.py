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


def row_level_security_statements(table_names: list[str]) -> list[str]:
    """SQL that turns on row level security for each table, in a stable order."""
    return [
        f'ALTER TABLE public."{name}" ENABLE ROW LEVEL SECURITY'
        for name in sorted(table_names)
    ]


async def enable_row_level_security(conn: AsyncConnection) -> list[str]:
    """Turn on row level security for every table in the public schema on Postgres.

    With it on and no policies, Supabase's public API (the anon and signed-in
    keys) can no longer read or change any row. The backend connects as the
    tables' owner, which row level security does not apply to, so the app and
    the weekly scripts keep working. Tables are read from the database rather
    than the models so raw-SQL tables such as tournament_winners are covered.
    SQLite has no such feature, so this does nothing there. Safe to run on
    every start.
    """
    if conn.dialect.name != "postgresql":
        return []
    rows = await conn.execute(
        text("SELECT tablename FROM pg_tables WHERE schemaname = 'public'")
    )
    statements = row_level_security_statements([row[0] for row in rows])
    for statement in statements:
        await conn.execute(text(statement))
    return statements
