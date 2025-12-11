"""Restaurant repository for data access."""

from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.restaurant import Restaurant
from app.repositories.base import BaseRepository


class RestaurantRepository(BaseRepository[Restaurant]):
    """Restaurant repository with custom queries."""

    def __init__(self, db: AsyncSession):
        super().__init__(Restaurant, db)

    async def get_by_cuisine(
        self, cuisine_type: str, skip: int = 0, limit: int = 100
    ) -> List[Restaurant]:
        """Get restaurants by cuisine type."""
        result = await self.db.execute(
            select(Restaurant)
            .where(Restaurant.cuisine_type == cuisine_type)
            .where(Restaurant.is_active.is_(True))
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def filter_restaurants(
        self,
        cuisine_type: Optional[str] = None,
        min_rating: Optional[float] = None,
        max_delivery_time: Optional[int] = None,
        max_delivery_fee: Optional[float] = None,
        skip: int = 0,
        limit: int = 100,
    ) -> List[Restaurant]:
        """Filter restaurants by various criteria."""
        query = select(Restaurant).where(Restaurant.is_active.is_(True))

        if cuisine_type:
            query = query.where(Restaurant.cuisine_type == cuisine_type)
        if min_rating:
            query = query.where(Restaurant.rating >= min_rating)
        if max_delivery_time:
            query = query.where(
                Restaurant.average_delivery_time <= max_delivery_time
            )
        if max_delivery_fee:
            query = query.where(Restaurant.delivery_fee <= max_delivery_fee)

        query = query.offset(skip).limit(limit)
        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def get_by_owner(self, owner_id: int) -> List[Restaurant]:
        """Get restaurants by owner ID."""
        result = await self.db.execute(
            select(Restaurant).where(Restaurant.owner_id == owner_id)
        )
        return list(result.scalars().all())
