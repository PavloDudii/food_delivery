"""Repository for favorite restaurant operations."""

from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.favorite_restaurant import FavoriteRestaurant
from app.models.restaurant import Restaurant
from app.repositories.base import BaseRepository


class FavoriteRepository(BaseRepository[FavoriteRestaurant]):
    """Repository for managing user's favorite restaurants."""

    def __init__(self, db: AsyncSession):
        """Initialize repository with database session."""
        super().__init__(FavoriteRestaurant, db)

    async def get_user_favorites(self, user_id: int) -> List[Restaurant]:
        """
        Get all favorite restaurants for a user.

        Args:
            user_id: The user ID

        Returns:
            List of Restaurant objects that are favorited by the user
        """
        result = await self.db.execute(
            select(FavoriteRestaurant.restaurant_id).where(
                FavoriteRestaurant.user_id == user_id
            )
        )
        favorite_ids = [row[0] for row in result.all()]

        if not favorite_ids:
            return []

        restaurants_result = await self.db.execute(
            select(Restaurant)
            .where(Restaurant.id.in_(favorite_ids))
            .where(Restaurant.is_active.is_(True))
        )
        return list(restaurants_result.scalars().all())

    async def is_favorite(self, user_id: int, restaurant_id: int) -> bool:
        """
        Check if a restaurant is in user's favorites.

        Args:
            user_id: The user ID
            restaurant_id: The restaurant ID

        Returns:
            True if restaurant is favorited, False otherwise
        """
        result = await self.db.execute(
            select(FavoriteRestaurant).where(
                FavoriteRestaurant.user_id == user_id,
                FavoriteRestaurant.restaurant_id == restaurant_id,
            )
        )
        return result.scalar_one_or_none() is not None

    async def add_favorite(
        self, user_id: int, restaurant_id: int
    ) -> FavoriteRestaurant:
        """
        Add a restaurant to user's favorites.

        Args:
            user_id: The user ID
            restaurant_id: The restaurant ID

        Returns:
            The created FavoriteRestaurant object
        """
        favorite = FavoriteRestaurant(
            user_id=user_id, restaurant_id=restaurant_id
        )
        self.db.add(favorite)
        await self.db.flush()
        return favorite

    async def remove_favorite(self, user_id: int, restaurant_id: int) -> bool:
        """
        Remove a restaurant from user's favorites.

        Args:
            user_id: The user ID
            restaurant_id: The restaurant ID

        Returns:
            True if favorite was removed, False if it didn't exist
        """
        result = await self.db.execute(
            select(FavoriteRestaurant).where(
                FavoriteRestaurant.user_id == user_id,
                FavoriteRestaurant.restaurant_id == restaurant_id,
            )
        )
        favorite = result.scalar_one_or_none()

        if not favorite:
            return False

        await self.db.delete(favorite)
        return True
