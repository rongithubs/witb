import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine

from schema_upgrades import (
    enable_row_level_security,
    ensure_previous_ranking_column,
    row_level_security_statements,
)

pytestmark = pytest.mark.asyncio


@pytest.fixture
async def old_players_table():
    """A players table as it exists in production before previous_ranking."""
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.execute(
            text(
                "CREATE TABLE players (id INTEGER PRIMARY KEY, name TEXT, ranking INTEGER)"
            )
        )
        await conn.execute(
            text(
                "INSERT INTO players (id, name, ranking) VALUES (1, 'A', 3), (2, 'B', NULL)"
            )
        )
    yield engine
    await engine.dispose()


class TestEnsurePreviousRankingColumn:
    async def test_adds_column_seeded_with_current_rank(self, old_players_table):
        async with old_players_table.begin() as conn:
            added = await ensure_previous_ranking_column(conn)
            rows = (
                await conn.execute(
                    text(
                        "SELECT id, ranking, previous_ranking FROM players ORDER BY id"
                    )
                )
            ).all()

        assert (added, [tuple(r) for r in rows]) == (True, [(1, 3, 3), (2, None, None)])

    async def test_second_call_changes_nothing(self, old_players_table):
        async with old_players_table.begin() as conn:
            await ensure_previous_ranking_column(conn)
            await conn.execute(
                text("UPDATE players SET previous_ranking = 9 WHERE id = 1")
            )
            added_again = await ensure_previous_ranking_column(conn)
            kept = await conn.scalar(
                text("SELECT previous_ranking FROM players WHERE id = 1")
            )

        assert (added_again, kept) == (False, 9)


class TestRowLevelSecurityStatements:
    def test_turns_on_row_level_security_for_every_table_in_name_order(self):
        assert row_level_security_statements(["witb_items", "players"]) == [
            'ALTER TABLE public."players" ENABLE ROW LEVEL SECURITY',
            'ALTER TABLE public."witb_items" ENABLE ROW LEVEL SECURITY',
        ]


class TestEnableRowLevelSecurity:
    async def test_does_nothing_on_sqlite(self, old_players_table):
        async with old_players_table.begin() as conn:
            assert await enable_row_level_security(conn) == []
