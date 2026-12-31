"""Unit tests for the bag value math (CLAUDE.md T-3, T-5)."""

import pytest

import schemas
from services.bag_value import (
    is_priced_category,
    summarize_bag_value,
    typical_used_price,
)


def listing(
    price: float,
    condition: str = "Used",
    title: str = "TaylorMade Qi10 Driver 9",
    currency: str = "USD",
) -> schemas.EBayProduct:
    return schemas.EBayProduct(
        product_id=f"{price}-{title}",
        title=title,
        price_info=schemas.EBayPriceInfo(
            current_price=price, condition=condition, currency=currency
        ),
        listing_url="https://www.ebay.com/itm/1",
        listing_type="FixedPrice",
    )


class TestTypicalUsedPrice:
    def test_uses_the_middle_used_price_not_the_cheapest(self):
        prices = [180.0, 220.0, 240.0, 260.0, 300.0]
        assert typical_used_price([listing(p) for p in prices], "Driver") == 240.0

    def test_leaves_out_new_listings_foreign_currency_and_accessories(self):
        listings = [
            listing(400.0, condition="New"),
            listing(90.0, currency="GBP"),
            listing(25.0, title="TaylorMade Qi10 driver headcover"),
            listing(60.0, title="Qi10 Driver Head Only"),
            listing(15.0, title="Qi10 driver adapter sleeve"),
            listing(200.0),
            listing(220.0),
        ]
        assert typical_used_price(listings, "Driver") == 210.0

    def test_drops_damaged_or_partial_listings_far_below_the_rest(self):
        prices = [40.0, 210.0, 220.0, 230.0]
        assert typical_used_price([listing(p) for p in prices], "Driver") == 220.0

    def test_prices_irons_from_full_sets_when_any_are_listed(self):
        listings = [
            listing(95.0, title="TaylorMade P7TW 7 iron single"),
            listing(110.0, title="TaylorMade P7TW 6 iron"),
            listing(1150.0, title="TaylorMade P7TW irons 4-PW X100"),
            listing(1250.0, title="TaylorMade P7TW iron set 5-PW"),
        ]
        assert typical_used_price(listings, "Irons") == 1200.0

    def test_returns_none_when_nothing_usable_is_listed(self):
        assert (
            typical_used_price(
                [listing(99.0, condition="New other (see details)")], "Driver"
            )
            is None
        )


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
                category="Driver", brand="TaylorMade", model="Qi10", used_price=189.5
            ),
            schemas.BagValueItem(
                category="Putter", brand="TaylorMade", model="Spider Tour X"
            ),
            schemas.BagValueItem(
                category="Wedges", brand="Titleist", model="Vokey SM9", used_price=95.25
            ),
        ]

        assert summarize_bag_value(items) == schemas.BagValueResponse(
            total=284.75, priced_count=2, item_count=3, items=items
        )
