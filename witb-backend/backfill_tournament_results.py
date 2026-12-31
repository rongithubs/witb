"""One-time step: save this season's finishes so player pages start with scores.

The weekly step only saves the latest finished event. This walks ESPN's season
calendar and saves every finished event that started in the given year, using
the same parser and table. Saving an event again replaces its rows, so running
this twice, or before a weekly run, never duplicates anything.

Usage: python backfill_tournament_results.py [year]   (defaults to this year)
"""

import asyncio
import sys
from datetime import date
from typing import Any

import aiohttp

import models
from database import SessionLocal, engine
from services.espn_course import fetch_course_name
from services.player_profile_service import PlayerProfileService
from services.tournament_results import (
    find_completed_event,
    finished_season_events,
    parse_event_results,
    with_course,
)

SCOREBOARD_URL = "https://site.api.espn.com/apis/site/v2/sports/golf/pga/scoreboard"
PAUSE_SECONDS = 1.0


async def fetch_scoreboard(
    session: aiohttp.ClientSession, dates: str | None = None
) -> dict[str, Any]:
    params = {"dates": dates} if dates else None
    async with session.get(SCOREBOARD_URL, params=params) as response:
        response.raise_for_status()
        data: dict[str, Any] = await response.json()
        return data


async def backfill(year: int, today: date) -> tuple[int, int, list[str]]:
    """Save every finished event of the year; return (events saved, rows saved, events skipped)."""
    saved_events, saved_rows, skipped = 0, 0, []
    timeout = aiohttp.ClientTimeout(total=30)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        calendar = finished_season_events(await fetch_scoreboard(session), year, today)
        for season_event in calendar:
            await asyncio.sleep(PAUSE_SECONDS)
            week = await fetch_scoreboard(
                session, season_event.end_date.strftime("%Y%m%d")
            )
            event = find_completed_event(week, season_event.event_id)
            if event is None:
                skipped.append(season_event.name)
                continue
            results = parse_event_results(event)
            if results.course is None:
                course = await fetch_course_name(session, results.event_id)
                results = with_course(results, course)
            async with SessionLocal() as db:
                rows = await PlayerProfileService(db).save_event(results)
            saved_events += 1
            saved_rows += rows
            print(
                f"{results.name}: saved {rows} finishes"
                f" ({results.course or 'course not found'})",
                flush=True,
            )
    return saved_events, saved_rows, skipped


async def main() -> int:
    year = int(sys.argv[1]) if len(sys.argv) > 1 else date.today().year
    async with engine.begin() as conn:
        await conn.run_sync(models.Base.metadata.create_all)

    events, rows, skipped = await backfill(year, date.today())
    print(f"Done: {events} events and {rows} finishes saved for {year}.")
    if skipped:
        print(f"Not on ESPN's scoreboard as finished, skipped: {', '.join(skipped)}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(asyncio.run(main()))
    except Exception as e:
        print(f"Backfilling tournament results failed: {e}")
        sys.exit(1)
