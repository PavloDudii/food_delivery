"""
Restaurant model with filtering capabilities.
"""

from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import (
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.dish import Dish
    from app.models.order import Order
    from app.models.review import Review
    from app.models.user_restaurant_stats import UserRestaurantStats
    from app.models.favorite_restaurant import FavoriteRestaurant


class Restaurant(Base):
    """
    Restaurant model representing food establishments.
    Supports filtering by cuisine, ratings, and delivery time.
    """

    __tablename__ = "restaurants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    cuisine_type: Mapped[str] = mapped_column(
        String(50), nullable=False, index=True
    )

    address: Mapped[str] = mapped_column(
        String(500), nullable=False, default="Lviv, Ukraine"
    )
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    image_url: Mapped[Optional[str]] = mapped_column(
        String(500), nullable=True
    )

    rating: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    review_count: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    average_delivery_time: Mapped[int] = mapped_column(
        Integer, nullable=False, default=30
    )
    min_order_amount: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False
    )
    delivery_fee: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )
    is_accepting_orders: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    owner_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    # Relationships
    owner: Mapped["User"] = relationship(
        "User", back_populates="owned_restaurants"
    )
    dishes: Mapped[list["Dish"]] = relationship(
        "Dish", back_populates="restaurant", cascade="all, delete-orphan"
    )
    orders: Mapped[list["Order"]] = relationship(
        "Order", back_populates="restaurant"
    )
    reviews: Mapped[list["Review"]] = relationship(
        "Review", back_populates="restaurant", cascade="all, delete-orphan"
    )

    user_stats: Mapped[list["UserRestaurantStats"]] = relationship(
        "UserRestaurantStats",
        back_populates="restaurant",
        cascade="all, delete-orphan",
    )

    favorited_by: Mapped[list["FavoriteRestaurant"]] = relationship(
        "FavoriteRestaurant",
        back_populates="restaurant",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<Restaurant(id={self.id}, name={self.name}, cuisine={self.cuisine_type})>"
