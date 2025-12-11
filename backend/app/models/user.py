"""
User model with loyalty system support.
Implements Decorator pattern for premium membership.
"""

from datetime import datetime
from typing import Optional, TYPE_CHECKING
from sqlalchemy import (
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    Enum as SQLEnum,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
import enum

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.order import Order
    from app.models.restaurant import Restaurant
    from app.models.review import Review
    from app.models.user_restaurant_stats import UserRestaurantStats
    from app.models.favorite_restaurant import FavoriteRestaurant


class UserRole(str, enum.Enum):
    """User roles in the system."""

    CUSTOMER = "customer"
    RESTAURANT_OWNER = "restaurant_owner"
    ADMIN = "admin"
    COURIER = "courier"


class User(Base):
    """
    User model representing all types of users in the system.
    Supports loyalty program with bonus points and premium membership.
    """

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(
        String, unique=True, index=True, nullable=False
    )
    username: Mapped[str] = mapped_column(
        String, unique=True, index=True, nullable=False
    )
    hashed_password: Mapped[str] = mapped_column(String, nullable=False)
    full_name: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    address: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    role: Mapped[UserRole] = mapped_column(
        SQLEnum(UserRole), default=UserRole.CUSTOMER, nullable=False
    )

    loyalty_points: Mapped[float] = mapped_column(
        Float, default=0.0, nullable=False
    )
    is_premium: Mapped[bool] = mapped_column(
        Boolean, default=False, nullable=False
    )
    premium_until: Mapped[Optional[datetime]] = mapped_column(
        DateTime, nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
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
    orders: Mapped[list["Order"]] = relationship(
        "Order", back_populates="customer", foreign_keys="Order.customer_id"
    )

    owned_restaurants: Mapped[list["Restaurant"]] = relationship(
        "Restaurant", back_populates="owner"
    )

    reviews: Mapped[list["Review"]] = relationship(
        "Review", back_populates="user", cascade="all, delete-orphan"
    )

    restaurant_stats: Mapped[list["UserRestaurantStats"]] = relationship(
        "UserRestaurantStats",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    favorite_restaurants: Mapped[list["FavoriteRestaurant"]] = relationship(
        "FavoriteRestaurant",
        back_populates="user",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email}, role={self.role})>"
