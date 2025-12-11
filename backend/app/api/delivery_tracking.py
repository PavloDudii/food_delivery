"""Delivery tracking endpoints for real-time courier location."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User
from app.core.dependencies import get_current_active_user
from app.schemas.delivery import (
    CourierLocationUpdate,
    DeliveryTrackingResponse,
)
from app.services.delivery_service import DeliveryService

router = APIRouter()


@router.get("/track/{order_id}", response_model=DeliveryTrackingResponse)
async def track_delivery(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get real-time delivery tracking information for an order."""
    delivery_service = DeliveryService(db)
    return await delivery_service.get_delivery_tracking(order_id, current_user)


@router.put("/{delivery_id}/location")
async def update_courier_location(
    delivery_id: int,
    location: CourierLocationUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update courier's current location (for couriers only)."""
    delivery_service = DeliveryService(db)
    return await delivery_service.update_courier_location(
        delivery_id, location, current_user
    )


@router.post("/{order_id}/move-courier/{direction}")
async def move_courier_simulation(
    order_id: int,
    direction: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Move courier along route (for restaurant owners to simulate delivery).
    Direction: 'forward' or 'backward'
    """
    delivery_service = DeliveryService(db)
    return await delivery_service.move_courier_simulation(
        order_id, direction, current_user
    )
