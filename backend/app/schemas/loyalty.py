"""Loyalty system schemas."""

from pydantic import BaseModel


class LoyaltyDiscountRequest(BaseModel):
    """Request to calculate discounts for an order."""

    restaurant_id: int
    food_subtotal: float
    use_points_discount: bool = False


class LoyaltyDiscountResponse(BaseModel):
    """Response with discount calculations."""

    point_discount: float  # 0.0 or 0.10
    restaurant_discount: float  # 0.0 or 0.05
    total_discount: float  # sum of above
    discount_amount: float  # dollar amount
    free_delivery: bool
    points_available: float
    can_use_points: bool
    can_buy_premium: bool


class PremiumCardResponse(BaseModel):
    """Response after purchasing premium card."""

    message: str
    is_premium: bool
    points_remaining: float
