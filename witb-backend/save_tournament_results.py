"""Weekly step: save each tracked player's finish from the latest finished event.

Reads ESPN's public golf scoreboard, keeps players we have in the database and
stores their finish, total, rounds and course for the player page.
"""

import asyncio
import sys
from typing import Any

import aiohttp

import models
from database import SessionLocal, engine
from services.espn_course import fetch_course_name
from services.player_profile_service import PlayerProfileService
from services.tournament_results import (
    latest_completed_event,
    parse_event_results,
    with_course,
)

SCOREBOARD_URL = "https://site.api.espn.com/apis/site/v2/sports/golf/pga/scoreboard"


async def fetch_scoreboard() -> dict[str, Any]:
    timeout = aiohttp.ClientTimeout(total=30)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(SCOREBOARD_URL) as response:
            response.raise_for_status()
            data: dict[str, Any] = await response.json()
            return data


async def main() -> int:
    async with engine.begin() as conn:
        await conn.run_sync(models.Base.metadata.create_all)

    event = latest_completed_event(await fetch_scoreboard())
    if event is None:
        print("No finished event on the ESPN scoreboard this week; nothing saved.")
        return 0

    results = parse_event_results(event)
    if results.course is None:
        timeout = aiohttp.ClientTimeout(total=30)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            course = await fetch_course_name(session, results.event_id)
        results = with_course(results, course)
    async with SessionLocal() as db:
        saved = await PlayerProfileService(db).save_event(results)
    print(
        f"Saved {saved} of {len(results.competitors)} finishes from {results.name}"
        f" ({results.course or 'course not listed'})."
    )
    return 0


if __name__ == "__main__":
    try:
        sys.exit(asyncio.run(main()))
    except Exception as e:
        print(f"Saving tournament results failed: {e}")
        sys.exit(1)
