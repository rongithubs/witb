from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, computed_field

from services.url_service import player_slug


class WITBItemBase(BaseModel):
    category: str
    brand: str
    model: str
    loft: str | None
    shaft: str | None
    product_url: str | None = None
    source_url: str | None = None


class WITBItem(WITBItemBase):
    id: UUID

    model_config = ConfigDict(from_attributes=True)


class WITBItemCreate(WITBItemBase):
    pass


class PlayerBase(BaseModel):
    name: str
    country: str | None
    tour: str | None
    age: int | None
    ranking: int | None
    photo_url: str | None = None


class Player(BaseModel):
    id: UUID
    name: str
    country: str | None
    tour: str | None
    age: int | None
    ranking: int | None
    previous_ranking: int | None = None
    photo_url: str | None = None
    last_updated: datetime | None = None
    witb_items: list[WITBItem] = []

    model_config = ConfigDict(from_attributes=True)

    @computed_field  # type: ignore[prop-decorator]
    @property
    def slug(self) -> str:
        """Name-based address for the player page, e.g. scottie-scheffler."""
        return player_slug(self.name)


class PlayerCreate(PlayerBase):
    pass


class SystemInfo(BaseModel):
    owgr_last_updated: datetime | None = None
    owgr_updated_count: int | None = None
    owgr_total_processed: int | None = None


class PaginatedPlayersResponse(BaseModel):
    items: list[Player]
    total: int
    page: int
    per_page: int
    total_pages: int
    system_info: SystemInfo | None = None


class ClubUsageItem(BaseModel):
    brand: str
    model: str
    count: int
    percentage: float
    rank: int
    brand_url: str | None = None


class LeaderboardResponse(BaseModel):
    categories: dict[str, list[ClubUsageItem]]
    total_categories: int
    total_unique_combinations: int


class BrandShareItem(BaseModel):
    brand: str
    count: int
    players: int
    percentage: float
    rank: int


class BrandShareResponse(BaseModel):
    """Share of every club, ball and putter in listed players' bags, by brand family."""

    brands: list[BrandShareItem]
    total_pieces: int
    total_bags: int


class BrandResponse(BaseModel):
    """Schema for brands list response."""

    brands: list[str]
    total: int


class BagChangeItem(BaseModel):
    """Schema for a single detected equipment change in the bag-change feed."""

    id: UUID
    player_id: UUID
    player_name: str | None = None
    player_photo_url: str | None = None
    category: str
    change_type: str  # "added" | "removed" | "switched"
    old_brand: str | None = None
    old_model: str | None = None
    old_loft: str | None = None
    old_shaft: str | None = None
    new_brand: str | None = None
    new_model: str | None = None
    new_loft: str | None = None
    new_shaft: str | None = None
    detected_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RoundScoreOut(BaseModel):
    """One round of a player's event: strokes, and each nine when ESPN gives holes."""

    number: int
    strokes: int | None = None
    front: int | None = None
    back: int | None = None


class PlayerResultOut(BaseModel):
    """A player's finish at one event."""

    event_id: str
    event_name: str
    start_date: date | None = None
    course: str | None = None
    position: str
    to_par: int | None = None
    total_strokes: int | None = None
    rounds: list[RoundScoreOut]


class PlayerResultsResponse(BaseModel):
    """A player's recent finishes, newest first."""

    results: list[PlayerResultOut]
    tracking_since: date | None = None


class BagValueItem(BaseModel):
    """One bag item and its typical used eBay price, if any listing fits."""

    category: str
    brand: str
    model: str
    used_price: float | None = None


class BagValueResponse(BaseModel):
    """Estimated used value of a player's bag from current eBay listings (median per club)."""

    total: float
    priced_count: int
    item_count: int
    items: list[BagValueItem]


class BagChangesResponse(BaseModel):
    """Schema for the bag-change feed (newest first)."""

    changes: list[BagChangeItem]
    total: int


class UserBase(BaseModel):
    email: str | None = None
    phone: str | None = None


class User(UserBase):
    id: UUID
    supabase_user_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserCreate(UserBase):
    supabase_user_id: UUID


class AuthUser(BaseModel):
    """Schema for authenticated user with JWT token info."""

    user_id: UUID
    supabase_user_id: UUID
    email: str | None = None
    phone: str | None = None
    exp: int  # Token expiration timestamp
    iat: int  # Token issued at timestamp


class FavoritePlayerRequest(BaseModel):
    """Schema for adding player to favorites."""

    player_id: UUID


class FavoritePlayerResponse(BaseModel):
    """Schema for favorite player with player details."""

    id: UUID
    player: Player
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserFavoritesResponse(BaseModel):
    """Schema for user's favorite players list."""

    favorites: list[FavoritePlayerResponse]
    total: int


# eBay API Integration Schemas


class EBaySearchRequest(BaseModel):
    """Schema for eBay product search requests."""

    brand: str | None = None
    model: str | None = None
    category: str | None = None
    condition: str | None = "New"
    max_price: float | None = None
    min_price: float | None = None
    limit: int = 20


class EBayPriceInfo(BaseModel):
    """Schema for eBay product pricing information."""

    current_price: float
    currency: str = "USD"
    condition: str
    shipping_cost: float | None = None
    buy_it_now_price: float | None = None
    auction_end_time: datetime | None = None


class EBayProduct(BaseModel):
    """Schema for eBay product listing."""

    product_id: str
    title: str
    brand: str | None = None
    model: str | None = None
    category: str | None = None
    price_info: EBayPriceInfo
    listing_url: str
    image_url: str | None = None
    seller_info: dict | None = None
    location: str | None = None
    listing_type: str  # "Auction", "FixedPrice", etc.


class EBaySearchResponse(BaseModel):
    """Schema for eBay search results."""

    products: list[EBayProduct]
    total_found: int
    page: int
    per_page: int
    search_query: str


class EBayEnrichmentRequest(BaseModel):
    """Schema for enriching WITB items with eBay data."""

    witb_item_ids: list[UUID]
    search_options: EBaySearchRequest | None = None


class EnrichedWITBItem(WITBItem):
    """Schema for WITB item enriched with eBay pricing data."""

    ebay_product_id: str | None = None
    current_price: float | None = None
    price_currency: str | None = None
    price_condition: str | None = None
    price_last_updated: datetime | None = None
    ebay_listing_url: str | None = None


# User WITB Item Schemas


class UserWITBItemBase(BaseModel):
    category: str
    brand: str
    model: str
    loft: str | None = None
    shaft: str | None = None
    carry_distance: int | None = None
    notes: str | None = None
    purchase_date: date | None = None
    purchase_price: float | None = None


class UserWITBItem(UserWITBItemBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserWITBItemCreate(UserWITBItemBase):
    pass


class UserWITBItemUpdate(BaseModel):
    category: str | None = None
    brand: str | None = None
    model: str | None = None
    loft: str | None = None
    shaft: str | None = None
    carry_distance: int | None = None
    notes: str | None = None
    purchase_date: date | None = None
    purchase_price: float | None = None


class UserBagResponse(BaseModel):
    """Schema for user's complete bag of equipment."""

    items: list[UserWITBItem]
    total: int
