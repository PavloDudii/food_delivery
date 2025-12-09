"""Review repository for database operations."""
from typing import List, Optional
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.review import Review
from app.models.user import User
from app.repositories.base import BaseRepository


class ReviewRepository(BaseRepository[Review]):
    """Repository for Review model operations."""

    def __init__(self, db: AsyncSession):
        super().__init__(Review, db)

    async def get_by_restaurant(
        self,
        restaurant_id: int,
        skip: int = 0,
        limit: int = 100
    ) -> List[Review]:
        """Get all reviews for a restaurant with user information."""
        query = (
            select(Review)
            .where(Review.restaurant_id == restaurant_id)
            .options(selectinload(Review.user))
            .order_by(Review.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_by_user(
        self,
        user_id: int,
        skip: int = 0,
        limit: int = 100
    ) -> List[Review]:
        """Get all reviews by a user."""
        query = (
            select(Review)
            .where(Review.user_id == user_id)
            .options(selectinload(Review.restaurant))
            .order_by(Review.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_user_review_for_restaurant(
        self,
        user_id: int,
        restaurant_id: int
    ) -> Optional[Review]:
        """Check if user has already reviewed a restaurant."""
        query = select(Review).where(
            Review.user_id == user_id,
            Review.restaurant_id == restaurant_id
        )
        result = await self.db.execute(query)
        return result.scalars().first()

    async def update_restaurant_rating(self, restaurant_id: int) -> None:
        """Recalculate and update restaurant's average rating and review count."""
        from app.models.restaurant import Restaurant

        # Calculate average rating and count
        query = select(
            func.avg(Review.rating).label('avg_rating'),
            func.count(Review.id).label('review_count')
        ).where(Review.restaurant_id == restaurant_id)

        result = await self.db.execute(query)
        row = result.first()

        if row:
            avg_rating = float(row.avg_rating) if row.avg_rating else 0.0
            review_count = int(row.review_count) if row.review_count else 0

            # Update restaurant
            restaurant_query = select(Restaurant).where(Restaurant.id == restaurant_id)
            restaurant_result = await self.db.execute(restaurant_query)
            restaurant = restaurant_result.scalars().first()

            if restaurant:
                restaurant.rating = round(avg_rating, 1)
                restaurant.review_count = review_count
