"""Unit tests for tour-wide brand share (pure logic, no database)."""

import pytest

from services.brand_share import brand_family, compute_brand_share


class TestBrandFamily:
    @pytest.mark.parametrize(
        ("brand", "family"),
        [
            ("Scotty Cameron", "Titleist"),
            ("Vokey", "Titleist"),
            ("Odyssey", "Callaway"),
            ("  TaylorMade ", "TaylorMade"),
            ("Bettinardi", "Bettinardi"),
        ],
    )
    def test_putter_and_wedge_lines_count_as_their_parent_company(
        self, brand: str, family: str
    ):
        assert brand_family(brand) == family


class TestComputeBrandShare:
    def test_counts_pieces_and_players_per_brand_family_largest_first(self):
        rows = [
            ("p1", "Driver", "Titleist"),
            ("p1", "Putter", "Scotty Cameron"),
            ("p1", "Ball", "Titleist"),
            ("p2", "Driver", "TaylorMade"),
            ("p2", "Putter", "Odyssey"),
            ("p2", "Ball", "Titleist"),
        ]

        assert compute_brand_share(rows) == [
            {
                "brand": "Titleist",
                "count": 4,
                "players": 2,
                "percentage": 66.7,
                "rank": 1,
            },
            {
                "brand": "Callaway",
                "count": 1,
                "players": 1,
                "percentage": 16.7,
                "rank": 2,
            },
            {
                "brand": "TaylorMade",
                "count": 1,
                "players": 1,
                "percentage": 16.7,
                "rank": 3,
            },
        ]

    def test_leaves_out_grips_and_brands_that_are_only_a_number_or_blank(self):
        rows = [
            ("p1", "Driver", "PING"),
            ("p1", "Grip", "Golf Pride"),
            ("p1", "Grips", "SuperStroke"),
            ("p1", "Iron", "2025"),
            ("p1", "Wedge", "  "),
        ]

        assert compute_brand_share(rows) == [
            {"brand": "PING", "count": 1, "players": 1, "percentage": 100.0, "rank": 1}
        ]

    def test_no_bags_gives_no_brands(self):
        assert compute_brand_share([]) == []
