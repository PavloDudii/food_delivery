"""Restaurant schemas for request/response validation."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class RestaurantBase(BaseModel):
    """Base restaurant schema."""

    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    cuisine_type: str = Field(..., min_length=1, max_length=50)
    image_url: Optional[str] = None
    min_order_amount: float = Field(default=0.0, ge=0)
    delivery_fee: float = Field(default=0.0, ge=0)
    average_delivery_time: int = Field(default=30, gt=0)


class RestaurantCreate(RestaurantBase):
    """Schema for creating a restaurant."""

    pass


class RestaurantUpdate(BaseModel):
    """Schema for updating restaurant data."""

    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    cuisine_type: Optional[str] = Field(None, min_length=1, max_length=50)
    image_url: Optional[str] = None
    min_order_amount: Optional[float] = Field(None, ge=0)
    delivery_fee: Optional[float] = Field(None, ge=0)
    average_delivery_time: Optional[int] = Field(None, gt=0)
    is_accepting_orders: Optional[bool] = None


class RestaurantResponse(RestaurantBase):
    """Schema for restaurant response."""

    id: int
    owner_id: int
    rating: float
    review_count: int
    is_active: bool
    is_accepting_orders: bool
    created_at: datetime

    class Config:
        from_attributes = True


class RestaurantFilter(BaseModel):
    """Schema for filtering restaurants."""

    cuisine_type: Optional[str] = None
    min_rating: Optional[float] = Field(None, ge=0, le=5)
    max_delivery_time: Optional[int] = Field(None, gt=0)
    max_delivery_fee: Optional[float] = Field(None, ge=0)
