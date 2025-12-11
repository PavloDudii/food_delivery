"""Loyalty program endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User
from app.core.dependencies import get_current_active_user
from app.services.loyalty_service import LoyaltyService
from app.schemas.loyalty import (
    LoyaltyDiscountRequest,
    LoyaltyDiscountResponse,
    PremiumCardResponse,
)

router = APIRouter()


@router.post("/calculate-discounts", response_model=LoyaltyDiscountResponse)
async def calculate_discounts(
    request: LoyaltyDiscountRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Calculate available discounts for an order."""
    loyalty_service = LoyaltyService(db)

    discounts = await loyalty_service.calculate_order_discounts(
        user=current_user,
        restaurant_id=request.restaurant_id,
        food_subtotal=request.food_subtotal,
        use_points_discount=request.use_points_discount,
    )

    return LoyaltyDiscountResponse(**discounts)


@router.post("/purchase-premium-card", response_model=PremiumCardResponse)
async def purchase_premium_card(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Purchase premium card for free delivery (costs 100 points)."""
    loyalty_service = LoyaltyService(db)

    try:
        updated_user = await loyalty_service.purchase_premium_card(
            current_user
        )
        await db.commit()
        await db.refresh(updated_user)

        return PremiumCardResponse(
            message="Premium card purchased successfully! You now have free delivery forever.",
            is_premium=updated_user.is_premium,
            points_remaining=updated_user.loyalty_points,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )


@router.get("/stats")
async def get_loyalty_stats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get user's loyalty stats including points, premium status, and restaurant discounts."""
    from sqlalchemy import select
    from app.models.user_restaurant_stats import UserRestaurantStats

    loyalty_service = LoyaltyService(db)

    # Get restaurant stats with explicit query to avoid lazy loading issues
    result = await db.execute(
        select(UserRestaurantStats).where(
            UserRestaurantStats.user_id == current_user.id
        )
    )
    user_restaurant_stats = result.scalars().all()

    restaurant_stats = []
    for stat in user_restaurant_stats:
        restaurant_stats.append(
            {
                "restaurant_id": stat.restaurant_id,
                "order_count": stat.order_count,
                "has_discount": stat.has_loyalty_discount,
            }
        )

    return {
        "loyalty_points": current_user.loyalty_points,
        "is_premium": current_user.is_premium,
        "can_buy_premium": await loyalty_service.can_purchase_premium_card(
            current_user
        ),
        "can_use_discount": await loyalty_service.can_use_discount(
            current_user
        ),
        "restaurant_stats": restaurant_stats,
        "premium_card_cost": LoyaltyService.PREMIUM_CARD_COST,
        "discount_cost": LoyaltyService.DISCOUNT_COST,
        "discount_percentage": LoyaltyService.DISCOUNT_PERCENTAGE,
        "restaurant_loyalty_orders": LoyaltyService.RESTAURANT_LOYALTY_ORDERS,
        "restaurant_loyalty_discount": LoyaltyService.RESTAURANT_LOYALTY_DISCOUNT,
    }
