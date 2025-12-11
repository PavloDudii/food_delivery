"""Favorite restaurant model for user preferences."""

from datetime import datetime
from typing import TYPE_CHECKING
from sqlalchemy import Integer, ForeignKey, DateTime, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.restaurant import Restaurant


class FavoriteRestaurant(Base):
    """
    Model to track user's favorite restaurants.
    """

    __tablename__ = "favorite_restaurants"
    __table_args__ = (
        UniqueConstraint(
            "user_id", "restaurant_id", name="uix_user_favorite_restaurant"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    restaurant_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("restaurants.id", ondelete="CASCADE"),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User", back_populates="favorite_restaurants"
    )
    restaurant: Mapped["Restaurant"] = relationship(
        "Restaurant", back_populates="favorited_by"
    )

    def __repr__(self) -> str:
        return f"<FavoriteRestaurant(user_id={self.user_id}, restaurant_id={self.restaurant_id})>"
