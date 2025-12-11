"""Review schemas for request/response validation."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class ReviewBase(BaseModel):
    """Base review schema."""

    rating: float = Field(
        ..., ge=1, le=5, description="Rating from 1 to 5 stars"
    )
    comment: Optional[str] = Field(None, max_length=1000)


class ReviewCreate(ReviewBase):
    """Schema for creating a review."""

    restaurant_id: int


class ReviewUpdate(BaseModel):
    """Schema for updating a review."""

    rating: Optional[float] = Field(None, ge=1, le=5)
    comment: Optional[str] = Field(None, max_length=1000)


class ReviewResponse(ReviewBase):
    """Schema for review response."""

    id: int
    restaurant_id: int
    user_id: int
    username: str  # Include username for display
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
