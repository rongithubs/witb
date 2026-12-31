"""Unit tests for the bag value math (CLAUDE.md T-3, T-5)."""

import pytest

import schemas
from services.bag_value import (
    is_priced_category,
    lowest_used_price,
    summarize_bag_value,
)


def listing(price: float, condition: str, currency: str = "USD") -> schemas.EBayProduct:
    return schemas.EBayProduct(
        product_id=f"{price}-{condition}",
        title="listing",
        price_info=schemas.EBayPriceInfo(
            current_price=price, condition=condition, currency=currency
        ),
        listing_url="https://www.ebay.com/itm/1",
        listing_type="FixedPrice",
    )


class TestLowestUsedPrice:
    def test_takes_the_cheapest_listing_that_is_not_new(self):
        listings = [
            listing(120.0, "New"),
            listing(210.0, "Pre-owned"),
            listing(189.5, "Used"),
        ]
        assert lowest_used_price(listings) == 189.5

    def test_returns_none_when_only_new_or_foreign_currency_listings_exist(self):
        listings = [
            listing(99.0, "New other (see details)"),
            listing(80.0, "Used", currency="GBP"),
        ]
        assert lowest_used_price(listings) is None


class TestIsPricedCategory:
    @pytest.mark.parametrize(
        ("category", "expected"),
        [
            ("Driver", True),
            ("Irons", True),
            ("Putter", True),
            ("Ball", False),
            ("Grips", False),
            ("grip", False),
        ],
    )
    def test_prices_clubs_but_not_balls_or_grips(self, category, expected):
        assert is_priced_category(category) is expected


class TestSummarizeBagValue:
    def test_adds_priced_items_and_counts_the_ones_without_a_price(self):
        items = [
            schemas.BagValueItem(
                category="Driver",
                brand="TaylorMade",
                model="Qi10",
                lowest_used_price=189.5,
            ),
            schemas.BagValueItem(
                category="Putter", brand="TaylorMade", model="Spider Tour X"
            ),
            schemas.BagValueItem(
                category="Wedges",
                brand="Titleist",
                model="Vokey SM9",
                lowest_used_price=95.25,
            ),
        ]

        assert summarize_bag_value(items) == schemas.BagValueResponse(
            total=284.75, priced_count=2, item_count=3, items=items
        )
