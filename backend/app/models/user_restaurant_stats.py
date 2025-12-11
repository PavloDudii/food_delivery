"""User restaurant statistics model for loyalty discounts."""

from typing import TYPE_CHECKING
from sqlalchemy import Integer, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.restaurant import Restaurant


class UserRestaurantStats(Base):
    """
    Track user orders per restaurant for loyalty discounts.
    After 10 orders to same restaurant, user gets 5% permanent discount.
    """

    __tablename__ = "user_restaurant_stats"
    __table_args__ = (
        UniqueConstraint(
            "user_id", "restaurant_id", name="uix_user_restaurant"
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
    order_count: Mapped[int] = mapped_column(
        Integer, default=0, nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User", back_populates="restaurant_stats"
    )
    restaurant: Mapped["Restaurant"] = relationship(
        "Restaurant", back_populates="user_stats"
    )

    def __repr__(self) -> str:
        return f"<UserRestaurantStats(user_id={self.user_id}, restaurant_id={self.restaurant_id}, orders={self.order_count})>"

    @property
    def has_loyalty_discount(self) -> bool:
        """Check if user qualifies for 5% loyalty discount at this restaurant."""
        return self.order_count >= 10
