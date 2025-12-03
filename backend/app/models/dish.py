"""
Dish model representing menu items.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Dish(Base):
    """
    Dish model representing menu items in restaurants.
    """
    __tablename__ = "dishes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Pricing
    price: Mapped[float] = mapped_column(Float, nullable=False)

    # Category
    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )  # Appetizers, Main Course, Desserts, Drinks, etc.

    # Image
    image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Availability
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Restaurant relation
    restaurant_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("restaurants.id", ondelete="CASCADE"),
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
    restaurant: Mapped["Restaurant"] = relationship("Restaurant", back_populates="dishes")
    order_items: Mapped[list["OrderItem"]] = relationship(
        "OrderItem",
        back_populates="dish"
    )

    def __repr__(self) -> str:
        return f"<Dish(id={self.id}, name={self.name}, price={self.price})>"
