"""Dish schemas for request/response validation."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class DishBase(BaseModel):
    """Base dish schema."""

    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    category: str = Field(..., min_length=1, max_length=50)
    image_url: Optional[str] = None


class DishCreate(DishBase):
    """Schema for creating a dish."""

    restaurant_id: int


class DishUpdate(BaseModel):
    """Schema for updating dish data."""

    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    category: Optional[str] = Field(None, min_length=1, max_length=50)
    image_url: Optional[str] = None
    is_available: Optional[bool] = None


class DishResponse(DishBase):
    """Schema for dish response."""

    id: int
    restaurant_id: int
    is_available: bool
    created_at: datetime

    class Config:
        from_attributes = True
