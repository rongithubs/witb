"""Unit tests for the pure ESPN results parser (CLAUDE.md T-3, T-5)."""

from datetime import date

import pytest

from services.tournament_results import (
    CompetitorResult,
    EventResults,
    RoundScore,
    SeasonEvent,
    find_completed_event,
    finished_season_events,
    latest_completed_event,
    match_competitors,
    normalize_player_name,
    parse_event_results,
    parse_to_par,
)

FRONT_HOLES = [4, 3, 4, 5, 4, 3, 4, 4, 3]
BACK_HOLES = [4, 4, 3, 5, 4, 4, 3, 4, 4]


def holes(front: list[int], back: list[int]) -> list[dict]:
    return [{"period": n + 1, "value": float(v)} for n, v in enumerate(front + back)]


def round_score(period: int, strokes: float, with_holes: bool = True) -> dict:
    entry: dict = {"period": period, "value": strokes, "displayValue": "-5"}
    if with_holes:
        entry["linescores"] = holes(FRONT_HOLES, BACK_HOLES)
    return entry


def event(
    status: str = "STATUS_FINAL", competitors: list | None = None, **extra
) -> dict:
    return {
        "id": "401703520",
        "name": "Hero World Challenge",
        "date": "2026-12-03T05:00Z",
        **extra,
        "competitions": [
            {
                "status": {"type": {"name": status}},
                "competitors": competitors or [],
            }
        ],
    }


class TestParseToPar:
    @pytest.mark.parametrize(
        ("raw", "expected"),
        [
            ("-21", -21),
            ("+3", 3),
            ("E", 0),
            ("4", 4),
            ("", None),
            ("WD", None),
            (None, None),
        ],
    )
    def test_reads_espn_to_par_strings(self, raw, expected):
        assert parse_to_par(raw) == expected


class TestNormalizePlayerName:
    def test_folds_accents_case_and_punctuation_so_names_match_our_players(self):
        assert [
            normalize_player_name("Ludvig Åberg"),
            normalize_player_name("J.J. Spaun"),
            normalize_player_name("  Nicolai  Højgaard "),
        ] == ["ludvig aberg", "jj spaun", "nicolai hojgaard"]


class TestLatestCompletedEvent:
    def test_picks_the_last_final_event_and_skips_one_in_progress(self):
        done = event()
        live = event(status="STATUS_IN_PROGRESS")
        assert latest_completed_event({"events": [done, live]}) is done

    def test_returns_none_when_nothing_has_finished(self):
        assert (
            latest_completed_event({"events": [event(status="STATUS_SCHEDULED")]})
            is None
        )


class TestFinishedSeasonEvents:
    TODAY = date(2026, 12, 31)

    def calendar(self, *entries: dict) -> dict:
        return {"leagues": [{"calendar": list(entries)}]}

    def test_keeps_finished_events_that_started_this_year(self):
        board = self.calendar(
            {
                "id": "1",
                "label": "Sony Open",
                "startDate": "2026-01-15T08:00Z",
                "endDate": "2026-01-18T08:00Z",
            },
            {
                "id": "2",
                "label": "Hero World Challenge",
                "startDate": "2026-12-03T08:00Z",
                "endDate": "2026-12-06T08:00Z",
            },
        )
        assert finished_season_events(board, 2026, self.TODAY) == [
            SeasonEvent("1", "Sony Open", date(2026, 1, 18)),
            SeasonEvent("2", "Hero World Challenge", date(2026, 12, 6)),
        ]

    def test_skips_last_years_events_unfinished_ones_and_entries_without_an_id(self):
        board = self.calendar(
            {
                "id": "0",
                "label": "RSM Classic",
                "startDate": "2025-11-20T08:00Z",
                "endDate": "2025-11-23T08:00Z",
            },
            {
                "id": "3",
                "label": "Sentry",
                "startDate": "2026-12-30T08:00Z",
                "endDate": "2027-01-02T08:00Z",
            },
            {
                "label": "No id",
                "startDate": "2026-03-01T08:00Z",
                "endDate": "2026-03-04T08:00Z",
            },
            "a plain label",
        )
        assert finished_season_events(board, 2026, self.TODAY) == []


class TestFindCompletedEvent:
    def test_returns_the_matching_final_event(self):
        assert find_completed_event({"events": [event()]}, "401703520") == event()

    @pytest.mark.parametrize(
        "board",
        [
            {"events": [event(status="STATUS_IN_PROGRESS")]},
            {"events": [event(id="999")]},
            {},
        ],
    )
    def test_returns_none_when_unfinished_or_missing(self, board):
        assert find_completed_event(board, "401703520") is None


class TestParseEventResults:
    def test_reads_finish_to_par_rounds_and_both_nines(self):
        front, back = sum(FRONT_HOLES), sum(BACK_HOLES)
        scoreboard = event(
            courses=[{"name": "Albany Golf Course"}],
            competitors=[
                {
                    "athlete": {"displayName": "Scottie Scheffler"},
                    "score": "-25",
                    "linescores": [round_score(1, 66.0), round_score(2, 66.0)],
                }
            ],
        )

        assert parse_event_results(scoreboard) == EventResults(
            event_id="401703520",
            name="Hero World Challenge",
            start_date=date(2026, 12, 3),
            course="Albany Golf Course",
            competitors=[
                CompetitorResult(
                    name="Scottie Scheffler",
                    position="1",
                    to_par=-25,
                    total_strokes=132,
                    rounds=[
                        RoundScore(number=1, strokes=66, front=front, back=back),
                        RoundScore(number=2, strokes=66, front=front, back=back),
                    ],
                )
            ],
        )

    def test_ties_share_a_t_position_and_short_rounds_mean_a_missed_cut(self):
        four_rounds = [round_score(n, 70.0, with_holes=False) for n in range(1, 5)]
        two_rounds = four_rounds[:2]
        scoreboard = event(
            competitors=[
                {
                    "athlete": {"displayName": "A"},
                    "score": "-10",
                    "linescores": four_rounds,
                },
                {
                    "athlete": {"displayName": "B"},
                    "score": "-8",
                    "linescores": four_rounds,
                },
                {
                    "athlete": {"displayName": "C"},
                    "score": "-8",
                    "linescores": four_rounds,
                },
                {
                    "athlete": {"displayName": "D"},
                    "score": "+4",
                    "linescores": two_rounds,
                },
            ]
        )

        results = parse_event_results(scoreboard)
        assert [
            (c.name, c.position, c.rounds[0].front) for c in results.competitors
        ] == [
            ("A", "1", None),
            ("B", "T2", None),
            ("C", "T2", None),
            ("D", "MC", None),
        ]

    def test_uses_espn_position_when_given_and_venue_when_no_course_list(self):
        scoreboard = event(
            competitors=[
                {
                    "athlete": {"displayName": "Justin Rose"},
                    "score": "-16",
                    "position": "1",
                }
            ]
        )
        scoreboard["competitions"][0]["venue"] = {"fullName": "TPC Southwind"}

        results = parse_event_results(scoreboard)
        assert (
            results.course,
            results.competitors[0].position,
            results.competitors[0].rounds,
        ) == (
            "TPC Southwind",
            "1",
            [],
        )

    def test_skips_competitors_without_a_name(self):
        scoreboard = event(
            competitors=[
                {"score": "-3"},
                {"athlete": {"displayName": "Valid"}, "score": "-1"},
            ]
        )
        assert [c.name for c in parse_event_results(scoreboard).competitors] == [
            "Valid"
        ]


class TestMatchCompetitors:
    def test_pairs_espn_names_with_our_players_despite_accents_and_skips_strangers(
        self,
    ):
        aberg = CompetitorResult(
            name="Ludvig Åberg", position="1", to_par=-10, total_strokes=None
        )
        stranger = CompetitorResult(
            name="Club Pro", position="40", to_par=2, total_strokes=None
        )
        players = [("id-aberg", "Ludvig Aberg"), ("id-scheffler", "Scottie Scheffler")]

        assert match_competitors([aberg, stranger], players) == [("id-aberg", aberg)]
