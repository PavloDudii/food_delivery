"""Delivery schemas for request/response validation."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel
from app.models.delivery import DeliveryType


class DeliveryBase(BaseModel):
    """Base delivery schema."""

    delivery_type: DeliveryType


class DeliveryCreate(DeliveryBase):
    """Schema for creating a delivery."""

    order_id: int
    courier_id: Optional[int] = None
    estimated_delivery_time: Optional[datetime] = None


class DeliveryUpdate(BaseModel):
    """Schema for updating delivery data."""

    courier_id: Optional[int] = None
    current_location: Optional[str] = None
    estimated_delivery_time: Optional[datetime] = None
    picked_up_at: Optional[datetime] = None
    delivered_at: Optional[datetime] = None


class DeliveryResponse(DeliveryBase):
    """Schema for delivery response."""

    id: int
    order_id: int
    courier_id: Optional[int]
    current_location: Optional[str]
    estimated_delivery_time: Optional[datetime]
    picked_up_at: Optional[datetime]
    delivered_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


class CourierLocationUpdate(BaseModel):
    """Schema for updating courier location."""

    latitude: float
    longitude: float
    current_location: Optional[str] = None


class DeliveryTrackingResponse(BaseModel):
    """Schema for delivery tracking response."""

    order_id: int
    delivery_id: int
    restaurant_name: str
    restaurant_address: str
    restaurant_latitude: float
    restaurant_longitude: float
    customer_address: str
    customer_latitude: Optional[float]
    customer_longitude: Optional[float]
    courier_latitude: Optional[float]
    courier_longitude: Optional[float]
    current_location: Optional[str]
    route_path: Optional[list[list[float]]] = None
    order_status: str
    estimated_delivery_time: Optional[str]
