"""Integration tests for WITB routes following CLAUDE.md T-2."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession

import models


class TestWitbRoutes:
    """Integration tests for WITB routes."""

    def test_get_club_leaderboard_returns_valid_response(self, client: TestClient):
        """Test GET /witb/leaderboard returns structured data."""
        # Act
        response = client.get("/witb/leaderboard")

        # Assert
        assert response.status_code == 200
        data = response.json()

        # Check response structure
        assert "categories" in data
        assert "total_categories" in data
        assert "total_unique_combinations" in data
        assert isinstance(data["categories"], dict)
        assert isinstance(data["total_categories"], int)
        assert isinstance(data["total_unique_combinations"], int)

        # With empty test database, should return empty categories
        assert data["total_categories"] == 0
        assert data["total_unique_combinations"] == 0

    def test_get_club_leaderboard_with_category_filter(self, client: TestClient):
        """Test GET /witb/leaderboard with category filter."""
        # Act
        response = client.get("/witb/leaderboard?category=Driver&limit=5")

        # Assert
        assert response.status_code == 200
        data = response.json()

        # Check response structure
        assert "categories" in data
        assert "total_categories" in data
        assert "total_unique_combinations" in data

        # With empty test database, should return empty results
        assert data["total_categories"] == 0

    def test_get_club_leaderboard_validates_limit_parameter(self, client: TestClient):
        """Test leaderboard endpoint validates limit parameter bounds."""
        # Test invalid limit (too high)
        response = client.get("/witb/leaderboard?limit=100")
        assert response.status_code == 422  # Validation error

        # Test invalid limit (too low)
        response = client.get("/witb/leaderboard?limit=0")
        assert response.status_code == 422  # Validation error

        # Test valid limit
        response = client.get("/witb/leaderboard?limit=10")
        assert response.status_code == 200

    def test_get_bag_changes_empty_db_returns_empty_feed(self, client: TestClient):
        """Test GET /witb/changes returns an empty feed when no changes exist."""
        response = client.get("/witb/changes")

        assert response.status_code == 200
        assert response.json() == {"changes": [], "total": 0}

    def test_get_bag_changes_validates_limit_parameter(self, client: TestClient):
        """Test /witb/changes enforces limit bounds (1..200)."""
        assert client.get("/witb/changes?limit=0").status_code == 422
        assert client.get("/witb/changes?limit=201").status_code == 422
        assert client.get("/witb/changes?limit=200").status_code == 200

    @pytest.mark.asyncio
    async def test_get_bag_changes_returns_seeded_change_with_player(
        self, client: TestClient, db_session: AsyncSession
    ):
        """Test GET /witb/changes returns a persisted change joined to its player."""
        player = models.Player(name="Rory McIlroy", tour="OGWR")
        db_session.add(player)
        await db_session.flush()
        db_session.add(
            models.WITBChange(
                player_id=player.id,
                category="Driver",
                change_type="switched",
                old_brand="TaylorMade",
                old_model="Stealth 2",
                new_brand="TaylorMade",
                new_model="Qi10",
            )
        )
        await db_session.commit()

        response = client.get("/witb/changes")

        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        item = data["changes"][0]
        assert (
            item["player_name"],
            item["category"],
            item["change_type"],
            item["old_model"],
            item["new_model"],
        ) == ("Rory McIlroy", "Driver", "switched", "Stealth 2", "Qi10")

    def test_get_brand_share_empty_db_returns_no_brands(self, client: TestClient):
        """Test GET /witb/brand-share with no bags returns an empty split."""
        response = client.get("/witb/brand-share")

        assert response.status_code == 200
        assert response.json() == {"brands": [], "total_pieces": 0, "total_bags": 0}

    @pytest.mark.asyncio
    async def test_get_brand_share_counts_listed_bags_by_brand_family(
        self, client: TestClient, db_session: AsyncSession
    ):
        """Test GET /witb/brand-share groups putter lines with their maker and skips dropped players."""
        listed = models.Player(name="Scottie Scheffler", tour="OGWR", ranking=1)
        dropped = models.Player(name="Dropped Player", tour="OGWR", ranking=None)
        db_session.add_all([listed, dropped])
        await db_session.flush()
        db_session.add_all(
            [
                models.WITBItem(
                    player_id=listed.id,
                    category="Driver",
                    brand="TaylorMade",
                    model="Qi4D",
                ),
                models.WITBItem(
                    player_id=listed.id,
                    category="Putter",
                    brand="Scotty Cameron",
                    model="Newport",
                ),
                models.WITBItem(
                    player_id=listed.id,
                    category="Ball",
                    brand="Titleist",
                    model="Pro V1",
                ),
                models.WITBItem(
                    player_id=listed.id,
                    category="Grip",
                    brand="Golf Pride",
                    model="Tour Velvet",
                ),
                models.WITBItem(
                    player_id=dropped.id, category="Driver", brand="PING", model="G440"
                ),
            ]
        )
        await db_session.commit()

        everything = client.get("/witb/brand-share").json()
        drivers = client.get("/witb/brand-share?category=Driver").json()

        assert (everything, drivers["brands"]) == (
            {
                "brands": [
                    {
                        "brand": "Titleist",
                        "count": 2,
                        "players": 1,
                        "percentage": 66.7,
                        "rank": 1,
                    },
                    {
                        "brand": "TaylorMade",
                        "count": 1,
                        "players": 1,
                        "percentage": 33.3,
                        "rank": 2,
                    },
                ],
                "total_pieces": 3,
                "total_bags": 1,
            },
            [
                {
                    "brand": "TaylorMade",
                    "count": 1,
                    "players": 1,
                    "percentage": 100.0,
                    "rank": 1,
                }
            ],
        )

    def test_get_brands_returns_valid_response(self, client: TestClient):
        """Test GET /witb/brands returns brand list with static brands."""
        # Act
        response = client.get("/witb/brands")

        # Assert
        assert response.status_code == 200
        data = response.json()

        # Check response structure
        assert "brands" in data
        assert "total" in data
        assert isinstance(data["brands"], list)
        assert isinstance(data["total"], int)

        # Should have at least static brands from BRAND_URLS
        assert data["total"] > 0
        assert len(data["brands"]) == data["total"]

        # Check for some known static brands
        assert "TaylorMade" in data["brands"]
        assert "Callaway" in data["brands"]
        assert "Titleist" in data["brands"]

    def test_get_brands_returns_sorted_alphabetically(self, client: TestClient):
        """Test GET /witb/brands returns brands sorted alphabetically."""
        # Act
        response = client.get("/witb/brands")

        # Assert
        assert response.status_code == 200
        data = response.json()

        # Check brands are sorted
        brands = data["brands"]
        assert brands == sorted(brands)
