"""Dish repository for data access."""

from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.dish import Dish
from app.repositories.base import BaseRepository


class DishRepository(BaseRepository[Dish]):
    """Dish repository with custom queries."""

    def __init__(self, db: AsyncSession):
        super().__init__(Dish, db)

    async def get_by_restaurant(
        self, restaurant_id: int, skip: int = 0, limit: int = 100
    ) -> List[Dish]:
        """Get dishes by restaurant ID."""
        result = await self.db.execute(
            select(Dish)
            .where(Dish.restaurant_id == restaurant_id)
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_available_dishes(
        self, restaurant_id: int, skip: int = 0, limit: int = 100
    ) -> List[Dish]:
        """Get available dishes by restaurant ID."""
        result = await self.db.execute(
            select(Dish)
            .where(Dish.restaurant_id == restaurant_id)
            .where(Dish.is_available.is_(True))
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_by_category(
        self,
        restaurant_id: int,
        category: str,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Dish]:
        """Get dishes by category within a restaurant."""
        result = await self.db.execute(
            select(Dish)
            .where(Dish.restaurant_id == restaurant_id)
            .where(Dish.category == category)
            .where(Dish.is_available.is_(True))
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())
