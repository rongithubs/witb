import uuid

from sqlalchemy import (
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
    or_,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class Player(Base):
    __tablename__ = "players"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    country = Column(String)
    tour = Column(String)
    age = Column(Integer)
    ranking = Column(Integer)
    previous_ranking = Column(Integer, nullable=True)
    photo_url = Column(String)
    last_updated = Column(
        DateTime, default=func.now()
    )  # Only set on creation, WITB scraper will update manually
    witb_items = relationship("WITBItem", back_populates="player", lazy="selectin")


def player_is_listed():
    """SQL condition for players the site shows.

    An OGWR player whose ranking was cleared dropped out of the top 50. They
    stay in the database with their bag, change history and favorites, but
    lists and club stats leave them out. Players on other tours are unchanged.
    """
    return or_(Player.tour.is_(None), Player.tour != "OGWR", Player.ranking.isnot(None))


class WITBItem(Base):
    __tablename__ = "witb_items"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    player_id = Column(UUID(as_uuid=True), ForeignKey("players.id"))
    category = Column(String)
    brand = Column(String)
    model = Column(String)
    loft = Column(String)
    shaft = Column(String)
    product_url = Column(String)
    source_url = Column(String, nullable=True)
    last_updated = Column(DateTime, default=func.now())
    player = relationship("Player", back_populates="witb_items")


class WITBChange(Base):
    """Append-only record of a single equipment change detected between scrapes."""

    __tablename__ = "witb_changes"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    player_id = Column(UUID(as_uuid=True), ForeignKey("players.id"), nullable=False)
    category = Column(String, nullable=False)
    change_type = Column(String, nullable=False)  # "added" | "removed" | "switched"
    old_brand = Column(String, nullable=True)
    old_model = Column(String, nullable=True)
    old_loft = Column(String, nullable=True)
    old_shaft = Column(String, nullable=True)
    new_brand = Column(String, nullable=True)
    new_model = Column(String, nullable=True)
    new_loft = Column(String, nullable=True)
    new_shaft = Column(String, nullable=True)
    detected_at = Column(DateTime, default=func.now())
    player = relationship("Player", lazy="selectin")


class PlayerResult(Base):
    """One player's finish at one event, saved by the weekly ESPN pull."""

    __tablename__ = "player_results"
    __table_args__ = (UniqueConstraint("player_id", "event_id"),)
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    player_id = Column(UUID(as_uuid=True), ForeignKey("players.id"), nullable=False)
    event_id = Column(String, nullable=False)
    event_name = Column(String, nullable=False)
    start_date = Column(Date, nullable=True)
    course = Column(String, nullable=True)
    position = Column(String, nullable=False)
    to_par = Column(Integer, nullable=True)
    total_strokes = Column(Integer, nullable=True)
    rounds_json = Column(Text, nullable=False, default="[]")
    saved_at = Column(DateTime, default=func.now())


class SystemUpdate(Base):
    __tablename__ = "system_updates"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    update_type = Column(String, nullable=False)  # "owgr", "witb", etc.
    last_updated = Column(DateTime, default=func.now())
    details = Column(String, nullable=True)  # JSON string with update details


class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    supabase_user_id = Column(UUID(as_uuid=True), unique=True, nullable=False)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    favorite_players = relationship(
        "FavoritePlayer", back_populates="user", lazy="selectin"
    )
    user_witb_items = relationship(
        "UserWITBItem", back_populates="user", lazy="selectin"
    )


class FavoritePlayer(Base):
    __tablename__ = "user_favorite_players"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    player_id = Column(UUID(as_uuid=True), ForeignKey("players.id"), nullable=False)
    created_at = Column(DateTime, default=func.now())
    user = relationship("User", back_populates="favorite_players")
    player = relationship("Player", lazy="selectin")

    __table_args__ = (
        UniqueConstraint("user_id", "player_id", name="unique_user_player_favorite"),
    )


class UserWITBItem(Base):
    __tablename__ = "user_witb_items"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    category = Column(String, nullable=False)
    brand = Column(String, nullable=False)
    model = Column(String, nullable=False)
    loft = Column(String, nullable=True)
    shaft = Column(String, nullable=True)
    carry_distance = Column(Integer, nullable=True)  # Average carry distance in yards
    notes = Column(Text, nullable=True)
    purchase_date = Column(Date, nullable=True)
    purchase_price = Column(Float, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    user = relationship("User", back_populates="user_witb_items")
