"""Order schemas for request/response validation."""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field
from app.models.order import OrderStatus, PaymentMethod


class OrderItemBase(BaseModel):
    """Base order item schema."""

    dish_id: int
    quantity: int = Field(..., gt=0)


class OrderItemCreate(OrderItemBase):
    """Schema for creating an order item."""

    pass


class OrderItemResponse(OrderItemBase):
    """Schema for order item response."""

    id: int
    price: float
    subtotal: float
    dish_name: Optional[str] = None

    class Config:
        from_attributes = True


class OrderBase(BaseModel):
    """Base order schema."""

    restaurant_id: int
    payment_method: PaymentMethod
    delivery_address: str = Field(..., min_length=5, max_length=500)
    notes: Optional[str] = None


class OrderCreate(OrderBase):
    """Schema for creating an order (Builder pattern concept)."""

    items: List[OrderItemCreate] = Field(..., min_items=1)
    use_loyalty_discount: bool = False  # Use 50 points for 10% discount


class OrderUpdate(BaseModel):
    """Schema for updating order status."""

    status: Optional[OrderStatus] = None
    is_paid: Optional[bool] = None
    cancellation_reason: Optional[str] = Field(None, max_length=500)


class OrderResponse(OrderBase):
    """Schema for order response."""

    id: int
    customer_id: int
    status: OrderStatus
    is_paid: bool
    subtotal: float
    delivery_fee: float
    discount: float
    total: float
    cancellation_reason: Optional[str]
    restaurant_name: Optional[str] = None
    items: List[OrderItemResponse]
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True
