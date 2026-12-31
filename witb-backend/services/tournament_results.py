"""Pure parsing of ESPN's golf scoreboard into per-player results (CLAUDE.md C-4).

Free of database code so it can be unit-tested on its own. The weekly run feeds
it the scoreboard and saves the rows for players we track.
"""

import re
import unicodedata
from dataclasses import dataclass, field
from datetime import date
from typing import Any

FINAL_STATUSES = frozenset({"STATUS_FINAL", "Final"})
MISSED_CUT = "MC"
PLAYOFF_SHARE = 0.2


@dataclass(frozen=True)
class RoundScore:
    number: int
    strokes: int | None
    front: int | None = None
    back: int | None = None


@dataclass(frozen=True)
class CompetitorResult:
    name: str
    position: str
    to_par: int | None
    total_strokes: int | None
    rounds: list[RoundScore] = field(default_factory=list)


@dataclass(frozen=True)
class SeasonEvent:
    event_id: str
    name: str
    end_date: date


@dataclass(frozen=True)
class EventResults:
    event_id: str
    name: str
    start_date: date | None
    course: str | None
    competitors: list[CompetitorResult]


def parse_to_par(raw: Any) -> int | None:
    """Read ESPN's to-par text ("-21", "+3", "E") as a number."""
    if raw is None:
        return None
    text = str(raw).strip()
    if text.upper() == "E":
        return 0
    try:
        return int(text)
    except ValueError:
        return None


def normalize_player_name(name: str) -> str:
    """Fold accents, case and punctuation so ESPN names match our player names."""
    folded = unicodedata.normalize("NFKD", name.replace("ø", "o").replace("Ø", "O"))
    ascii_only = "".join(c for c in folded if not unicodedata.combining(c))
    letters = re.sub(r"[^a-z\s]", "", ascii_only.lower())
    return " ".join(letters.split())


def match_competitors(
    competitors: list[CompetitorResult], players: list[tuple[Any, str]]
) -> list[tuple[Any, CompetitorResult]]:
    """Pair ESPN competitors with our players whose names match after folding."""
    by_name = {normalize_player_name(name): player_id for player_id, name in players}
    return [
        (by_name[key], competitor)
        for competitor in competitors
        if (key := normalize_player_name(competitor.name)) in by_name
    ]


def latest_completed_event(scoreboard: dict[str, Any]) -> dict[str, Any] | None:
    """Return the last event on the scoreboard whose play is final."""
    finished = [
        event
        for event in scoreboard.get("events", [])
        if _status_name(event) in FINAL_STATUSES
    ]
    return finished[-1] if finished else None


def finished_season_events(
    scoreboard: dict[str, Any], year: int, today: date
) -> list[SeasonEvent]:
    """List the events on ESPN's season calendar that started in `year` and ended before today."""
    leagues = scoreboard.get("leagues") or [{}]
    events = []
    for entry in leagues[0].get("calendar", []):
        if not isinstance(entry, dict) or not entry.get("id"):
            continue
        start = _parse_date(entry.get("startDate"))
        end = _parse_date(entry.get("endDate")) or start
        if start is None or end is None or start.year != year or end >= today:
            continue
        events.append(SeasonEvent(str(entry["id"]), str(entry.get("label", "")), end))
    return events


def find_completed_event(
    scoreboard: dict[str, Any], event_id: str
) -> dict[str, Any] | None:
    """Return the event with this id if the scoreboard shows its play as final."""
    for event in scoreboard.get("events", []):
        if str(event.get("id")) == event_id and _status_name(event) in FINAL_STATUSES:
            return dict(event)
    return None


def parse_event_results(event: dict[str, Any]) -> EventResults:
    """Turn one ESPN event into finishes, totals and round scores for its field."""
    competition = (event.get("competitions") or [{}])[0]
    raw = [c for c in competition.get("competitors", []) if _athlete_name(c)]
    rounds_by_name = {_athlete_name(c): _parse_rounds(c) for c in raw}
    full_rounds = _full_event_rounds([len(r) for r in rounds_by_name.values()])

    def made_cut(competitor: dict[str, Any]) -> bool:
        played = len(rounds_by_name[_athlete_name(competitor)])
        return full_rounds == 0 or played >= full_rounds

    finishers = [parse_to_par(c.get("score")) for c in raw if made_cut(c)]
    competitors = []
    for c in raw:
        name = _athlete_name(c)
        rounds = rounds_by_name[name]
        to_par = parse_to_par(c.get("score"))
        if not made_cut(c):
            position = MISSED_CUT
        elif c.get("position"):
            position = str(c["position"])
        else:
            position = _position_from_scores(to_par, finishers)
        competitors.append(
            CompetitorResult(
                name=name,
                position=position,
                to_par=to_par,
                total_strokes=(
                    sum(r.strokes for r in rounds if r.strokes is not None)
                    if rounds
                    else None
                ),
                rounds=rounds,
            )
        )

    return EventResults(
        event_id=str(event.get("id", "")),
        name=str(event.get("name", "")),
        start_date=_parse_date(event.get("date")),
        course=_course_name(event, competition),
        competitors=competitors,
    )


def _status_name(event: dict[str, Any]) -> str:
    competition = (event.get("competitions") or [{}])[0]
    return str(competition.get("status", {}).get("type", {}).get("name", ""))


def _athlete_name(competitor: dict[str, Any]) -> str:
    athlete = competitor.get("athlete") or {}
    return str(athlete.get("displayName") or athlete.get("fullName") or "").strip()


def _full_event_rounds(rounds_played: list[int]) -> int:
    """How many rounds the weekend field played, ignoring a playoff.

    A playoff gives the few players in it an extra round entry. Counting that as
    the full event would mark everyone else as a missed cut, so the full count
    is the most rounds that more than a fifth of the field reached.
    """
    field = len(rounds_played)
    for count in sorted(set(rounds_played), reverse=True):
        if (
            sum(1 for played in rounds_played if played >= count)
            > field * PLAYOFF_SHARE
        ):
            return count
    return 0


def _parse_rounds(competitor: dict[str, Any]) -> list[RoundScore]:
    rounds: list[RoundScore] = []
    for entry in competitor.get("linescores") or []:
        strokes = _as_int(entry.get("value"))
        if strokes is None or strokes == 0:
            continue
        holes = {
            _as_int(h.get("period")): _as_int(h.get("value"))
            for h in entry.get("linescores") or []
        }
        rounds.append(
            RoundScore(
                number=_as_int(entry.get("period")) or len(rounds) + 1,
                strokes=strokes,
                front=_nine(holes, range(1, 10)),
                back=_nine(holes, range(10, 19)),
            )
        )
    return rounds


def _nine(holes: dict[int | None, int | None], numbers: range) -> int | None:
    scores = [holes.get(n) for n in numbers]
    if any(s is None for s in scores):
        return None
    return sum(s for s in scores if s is not None)


def _position_from_scores(to_par: int | None, field_scores: list[int | None]) -> str:
    if to_par is None:
        return ""
    known = [s for s in field_scores if s is not None]
    better = sum(1 for s in known if s < to_par)
    tied = sum(1 for s in known if s == to_par) > 1
    return f"{'T' if tied else ''}{better + 1}"


def _course_name(event: dict[str, Any], competition: dict[str, Any]) -> str | None:
    courses = event.get("courses") or competition.get("courses") or []
    if courses and courses[0].get("name"):
        return str(courses[0]["name"])
    venue = competition.get("venue") or event.get("venue") or {}
    name = venue.get("fullName") or venue.get("name")
    return str(name) if name else None


def course_from_event_detail(detail: dict[str, Any]) -> str | None:
    """Course name from ESPN's event detail, when it lists the course inline."""
    for key in ("courses", "venues"):
        entries = detail.get(key) or []
        if entries and isinstance(entries[0], dict):
            name = entries[0].get("name") or entries[0].get("fullName")
            if name:
                return str(name)
    venue = detail.get("venue") or {}
    name = venue.get("fullName") or venue.get("name")
    return str(name) if name else None


def course_links(detail: dict[str, Any]) -> list[str]:
    """Links ESPN gives to its course or venue records instead of the names themselves."""
    links = []
    for key in ("courses", "venues"):
        for entry in detail.get(key) or []:
            if isinstance(entry, dict) and str(entry.get("$ref", "")).startswith(
                "http"
            ):
                links.append(str(entry["$ref"]))
    return links


def with_course(results: EventResults, course: str | None) -> EventResults:
    """The same results with the course filled in when the scoreboard left it out."""
    if results.course or not course:
        return results
    return EventResults(
        results.event_id, results.name, results.start_date, course, results.competitors
    )


def _parse_date(raw: Any) -> date | None:
    if not raw:
        return None
    try:
        return date.fromisoformat(str(raw)[:10])
    except ValueError:
        return None


def _as_int(value: Any) -> int | None:
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return None
