"""Unit tests for URL generation service following CLAUDE.md T-1."""

import pytest

from services.url_service import generate_pga_tracker_url, player_slug


class TestGeneratePGATrackerURL:
    """Unit tests for PGA Club Tracker URL generation."""

    def test_simple_name_url_generation(self):
        """Test URL generation for simple first and last names."""
        result = generate_pga_tracker_url("Scottie", "Scheffler")
        expected = "https://www.pgaclubtracker.com/players/scottie-scheffler-witb-whats-in-the-bag"
        assert result == expected

    def test_name_with_dots_url_generation(self):
        """Test URL generation for names with dots like 'J.J Spaun'."""
        result = generate_pga_tracker_url("J.J", "Spaun")
        expected = (
            "https://www.pgaclubtracker.com/players/j-j-spaun-witb-whats-in-the-bag"
        )
        assert result == expected

    def test_name_with_apostrophe_url_generation(self):
        """Test URL generation for names with apostrophes."""
        result = generate_pga_tracker_url("Brian", "O'Malley")
        expected = (
            "https://www.pgaclubtracker.com/players/brian-omalley-witb-whats-in-the-bag"
        )
        assert result == expected

    def test_name_with_spaces_url_generation(self):
        """Test URL generation for names with multiple words."""
        result = generate_pga_tracker_url("Tiger", "Woods Jr")
        expected = "https://www.pgaclubtracker.com/players/tiger-woods-jr-witb-whats-in-the-bag"
        assert result == expected

    def test_name_with_numbers_url_generation(self):
        """Test URL generation for names with numbers."""
        result = generate_pga_tracker_url("John", "Daly II")
        expected = (
            "https://www.pgaclubtracker.com/players/john-daly-ii-witb-whats-in-the-bag"
        )
        assert result == expected

    def test_empty_name_raises_error(self):
        """Test that empty names raise appropriate error."""
        with pytest.raises(
            ValueError, match="First name and last name cannot be empty"
        ):
            generate_pga_tracker_url("", "Smith")

        with pytest.raises(
            ValueError, match="First name and last name cannot be empty"
        ):
            generate_pga_tracker_url("John", "")

    def test_none_name_raises_error(self):
        """Test that None names raise appropriate error."""
        with pytest.raises(
            ValueError, match="First name and last name cannot be empty"
        ):
            generate_pga_tracker_url(None, "Smith")

        with pytest.raises(
            ValueError, match="First name and last name cannot be empty"
        ):
            generate_pga_tracker_url("John", None)


class TestAccentsAndKnownNames:
    """Addresses checked against pgaclubtracker.com player pages on 2026-12-22."""

    @pytest.mark.parametrize(
        "first,last,slug",
        [
            ("Alex", "Norén", "alex-noren"),
            ("Nicolai", "Højgaard", "nicolai-hojgaard"),
            ("Ludvig", "Åberg", "ludwig-aberg"),
            ("Si", "Woo Kim", "siwoo-kim"),
            ("Tom", "Kim", "joohyung-kim"),
        ],
    )
    def test_maps_to_the_site_address(self, first: str, last: str, slug: str):
        expected = (
            f"https://www.pgaclubtracker.com/players/{slug}-witb-whats-in-the-bag"
        )
        assert generate_pga_tracker_url(first, last) == expected

    @pytest.mark.parametrize("letter,plain", [("é", "e"), ("ø", "o"), ("å", "a")])
    def test_accented_letters_become_plain_letters(self, letter: str, plain: str):
        result = generate_pga_tracker_url("Test", f"Na{letter}me")
        assert f"/test-na{plain}me-witb" in result


class TestPlayerSlug:
    @pytest.mark.parametrize(
        ("name", "expected"),
        [
            ("Scottie Scheffler", "scottie-scheffler"),
            ("Ludvig Åberg", "ludvig-aberg"),
            ("Nicolai Højgaard", "nicolai-hojgaard"),
            ("J.J. Spaun", "j-j-spaun"),
            ("Tyrrell O'Hatton", "tyrrell-ohatton"),
        ],
    )
    def test_turns_names_into_plain_lowercase_links(self, name, expected):
        assert player_slug(name) == expected
