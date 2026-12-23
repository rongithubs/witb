"""URL generation service for PGA Club Tracker following CLAUDE.md C-4."""

import re
import unicodedata

# Manual mappings for players whose database names don't match PGA Club Tracker URLs
# Checked against pgaclubtracker.com player pages on 2026-12-22.
NAME_MAPPINGS = {
    "Matt Fitzpatrick": "Matthew Fitzpatrick",
    "Ludvig Åberg": "Ludwig Aberg",  # Ludvig -> Ludwig, remove accent from å
    "Si Woo Kim": "Siwoo Kim",
    "Tom Kim": "Joohyung Kim",  # the site files him under his given name
    # Add more mappings as needed
}

# Letters that Unicode doesn't split into a plain letter plus an accent
_PLAIN_LETTERS = str.maketrans({"ø": "o", "Ø": "O", "æ": "ae", "Æ": "AE", "ß": "ss"})


def _strip_accents(text: str) -> str:
    """Turn accented letters into plain ones (Norén -> Noren, Højgaard -> Hojgaard)."""
    decomposed = unicodedata.normalize("NFKD", text.translate(_PLAIN_LETTERS))
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def generate_pga_tracker_url(first_name: str | None, last_name: str | None) -> str:
    """
    Generate PGA Club Tracker WITB URL from player names.

    Args:
        first_name: Player's first name (e.g., "Scottie", "J.J")
        last_name: Player's last name (e.g., "Scheffler", "Spaun")

    Returns:
        Complete URL for player's WITB page

    Raises:
        ValueError: If first_name or last_name is empty or None

    Examples:
        >>> generate_pga_tracker_url("Scottie", "Scheffler")
        "https://www.pgaclubtracker.com/players/scottie-scheffler-witb-whats-in-the-bag"

        >>> generate_pga_tracker_url("J.J", "Spaun")
        "https://www.pgaclubtracker.com/players/j-j-spaun-witb-whats-in-the-bag"
    """
    if not first_name or not last_name:
        raise ValueError("First name and last name cannot be empty")

    # Check for manual name mappings
    full_name = f"{first_name} {last_name}"
    if full_name in NAME_MAPPINGS:
        full_name = NAME_MAPPINGS[full_name]

    # Replace dots with hyphens (J.J -> J-J), after dropping accents
    slug = _strip_accents(full_name).replace(".", "-")

    # Remove apostrophes (O'Malley -> OMalley)
    slug = slug.replace("'", "")

    # Replace spaces and special characters with hyphens
    slug = re.sub(
        r"[^\w\s-]", "", slug
    )  # Remove non-alphanumeric except spaces/hyphens
    slug = re.sub(r"\s+", "-", slug)  # Replace spaces with hyphens
    slug = re.sub(r"-+", "-", slug)  # Replace multiple hyphens with single hyphen
    slug = slug.lower().strip("-")  # Lowercase and remove trailing hyphens

    base_url = "https://www.pgaclubtracker.com/players"
    return f"{base_url}/{slug}-witb-whats-in-the-bag"
