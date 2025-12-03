"""
Delivery model implementing Strategy pattern for delivery types.
"""
from datetime import datetime
from typing import Optional
import enum
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, Enum as SQLEnum, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class DeliveryType(str, enum.Enum):
    """
    Delivery type enumeration - implements Strategy pattern.
    Different delivery strategies: standard, express, pickup.
    """
    STANDARD = "standard"
    EXPRESS = "express"
    PICKUP = "pickup"


class Delivery(Base):
    """
    Delivery model for tracking order delivery.
    Implements Strategy pattern for different delivery types.
    """
    __tablename__ = "deliveries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    order_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("orders.id", ondelete="CASCADE"),
        nullable=False,
        unique=True
    )

    # Delivery type (Strategy pattern)
    delivery_type: Mapped[DeliveryType] = mapped_column(
        SQLEnum(DeliveryType),
        nullable=False
    )

    # Courier assignment (optional for pickup)
    courier_id: Mapped[Optional[int]] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    # Tracking
    current_location: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    estimated_delivery_time: Mapped[Optional[datetime]] = mapped_column(
        DateTime,
        nullable=True
    )

    # Timestamps
    picked_up_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    delivered_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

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
    order: Mapped["Order"] = relationship("Order", back_populates="delivery")
    courier: Mapped[Optional["User"]] = relationship("User")

    def __repr__(self) -> str:
        return f"<Delivery(id={self.id}, type={self.delivery_type}, order_id={self.order_id})>"
