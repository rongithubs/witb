"""Look up an event's course on ESPN when the golf scoreboard leaves it out.

ESPN's scoreboard often has no course for golf events, so the weekly step and
the backfill ask ESPN's event detail for it, following one link to the course
record when the detail only links to it. Any failure just leaves the course
empty; it never stops results from being saved.
"""

from typing import Any

import aiohttp

from services.tournament_results import course_from_event_detail, course_links

EVENT_DETAIL_URL = (
    "https://sports.core.api.espn.com/v2/sports/golf/leagues/pga/events/{event_id}"
)


async def _get_json(session: aiohttp.ClientSession, url: str) -> dict[str, Any]:
    async with session.get(url) as response:
        response.raise_for_status()
        data: dict[str, Any] = await response.json(content_type=None)
        return data


async def fetch_course_name(
    session: aiohttp.ClientSession, event_id: str
) -> str | None:
    try:
        detail = await _get_json(session, EVENT_DETAIL_URL.format(event_id=event_id))
        course = course_from_event_detail(detail)
        links = course_links(detail)
        if course is None and links:
            name = (await _get_json(session, links[0])).get("name")
            course = str(name) if name else None
        return course
    except (aiohttp.ClientError, TimeoutError, ValueError):
        return None
