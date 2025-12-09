"""Loyalty service for managing points, discounts, and premium cards."""
from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.user_restaurant_stats import UserRestaurantStats


class LoyaltyService:
    """
    Service for managing customer loyalty program.

    Rules:
    - $1 spent on food = 1 loyalty point
    - 100 points = Premium card (free delivery forever)
    - 50 points = 10% discount on food for one order
    - 10+ orders at same restaurant = 5% permanent discount (stacks with point discount)
    """

    PREMIUM_CARD_COST = 100  # points
    DISCOUNT_COST = 50  # points for 10% discount
    DISCOUNT_PERCENTAGE = 0.10  # 10% discount
    RESTAURANT_LOYALTY_ORDERS = 10  # orders needed for restaurant discount
    RESTAURANT_LOYALTY_DISCOUNT = 0.05  # 5% discount

    def __init__(self, db: AsyncSession):
        self.db = db

    async def calculate_points_earned(self, food_subtotal: float) -> int:
        """Calculate loyalty points earned from food purchase."""
        return int(food_subtotal)  # $1 = 1 point

    async def award_points(self, user: User, points: int) -> User:
        """Award loyalty points to user."""
        user.loyalty_points += points
        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def can_purchase_premium_card(self, user: User) -> bool:
        """Check if user has enough points for premium card."""
        return user.loyalty_points >= self.PREMIUM_CARD_COST and not user.is_premium

    async def purchase_premium_card(self, user: User) -> User:
        """Purchase premium card (free delivery forever)."""
        if not await self.can_purchase_premium_card(user):
            raise ValueError("Not enough points or already have premium card")

        user.loyalty_points -= self.PREMIUM_CARD_COST
        user.is_premium = True
        user.premium_until = None  # Forever premium

        await self.db.flush()
        await self.db.refresh(user)
        return user

    async def can_use_discount(self, user: User) -> bool:
        """Check if user has enough points for 10% discount."""
        return user.loyalty_points >= self.DISCOUNT_COST

    async def apply_discount(self, user: User) -> tuple[User, float]:
        """
        Apply 10% discount and deduct points.
        Returns updated user and discount percentage.
        """
        if not await self.can_use_discount(user):
            raise ValueError("Not enough points for discount")

        user.loyalty_points -= self.DISCOUNT_COST
        await self.db.flush()
        await self.db.refresh(user)

        return user, self.DISCOUNT_PERCENTAGE

    async def get_restaurant_discount(self, user_id: int, restaurant_id: int) -> float:
        """
        Get restaurant-specific loyalty discount (5% after 10 orders).
        Returns discount percentage (0.05 or 0.0).
        """
        result = await self.db.execute(
            select(UserRestaurantStats)
            .where(
                UserRestaurantStats.user_id == user_id,
                UserRestaurantStats.restaurant_id == restaurant_id
            )
        )
        stats = result.scalar_one_or_none()

        if stats and stats.has_loyalty_discount:
            return self.RESTAURANT_LOYALTY_DISCOUNT
        return 0.0

    async def increment_restaurant_order_count(
        self, user_id: int, restaurant_id: int
    ) -> UserRestaurantStats:
        """Increment order count for user at restaurant."""
        result = await self.db.execute(
            select(UserRestaurantStats)
            .where(
                UserRestaurantStats.user_id == user_id,
                UserRestaurantStats.restaurant_id == restaurant_id
            )
        )
        stats = result.scalar_one_or_none()

        if not stats:
            # Create new stats record
            stats = UserRestaurantStats(
                user_id=user_id,
                restaurant_id=restaurant_id,
                order_count=1
            )
            self.db.add(stats)
        else:
            # Increment existing count
            stats.order_count += 1

        await self.db.flush()
        await self.db.refresh(stats)
        return stats

    async def calculate_order_discounts(
        self,
        user: User,
        restaurant_id: int,
        food_subtotal: float,
        use_points_discount: bool = False
    ) -> dict:
        """
        Calculate all applicable discounts for an order.

        Returns:
            dict with:
                - point_discount: float (0.0 or 0.10)
                - restaurant_discount: float (0.0 or 0.05)
                - total_discount: float (sum of above)
                - discount_amount: float (dollar amount)
                - free_delivery: bool
        """
        point_discount = 0.0
        if use_points_discount and await self.can_use_discount(user):
            point_discount = self.DISCOUNT_PERCENTAGE

        restaurant_discount = await self.get_restaurant_discount(
            user.id, restaurant_id
        )

        total_discount = point_discount + restaurant_discount
        discount_amount = food_subtotal * total_discount

        return {
            "point_discount": point_discount,
            "restaurant_discount": restaurant_discount,
            "total_discount": total_discount,
            "discount_amount": discount_amount,
            "free_delivery": user.is_premium,
            "points_available": user.loyalty_points,
            "can_use_points": await self.can_use_discount(user),
            "can_buy_premium": await self.can_purchase_premium_card(user),
        }
