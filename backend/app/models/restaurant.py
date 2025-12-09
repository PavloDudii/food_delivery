"""
Restaurant model with filtering capabilities.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Restaurant(Base):
    """
    Restaurant model representing food establishments.
    Supports filtering by cuisine, ratings, and delivery time.
    """
    __tablename__ = "restaurants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Business details
    cuisine_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )  # Italian, Japanese, Ukrainian, etc.

    # Image
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Ratings and reviews
    rating: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    review_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    # Delivery
    average_delivery_time: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=30
    )  # in minutes
    min_order_amount: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    delivery_fee: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_accepting_orders: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Owner
    owner_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )

    # Relationships
    owner: Mapped["User"] = relationship("User", back_populates="owned_restaurants")
    dishes: Mapped[list["Dish"]] = relationship(
        "Dish",
        back_populates="restaurant",
        cascade="all, delete-orphan"
    )
    orders: Mapped[list["Order"]] = relationship("Order", back_populates="restaurant")
    reviews: Mapped[list["Review"]] = relationship(
        "Review",
        back_populates="restaurant",
        cascade="all, delete-orphan"
    )

    user_stats: Mapped[list["UserRestaurantStats"]] = relationship(
        "UserRestaurantStats",
        back_populates="restaurant",
        cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Restaurant(id={self.id}, name={self.name}, cuisine={self.cuisine_type})>"
