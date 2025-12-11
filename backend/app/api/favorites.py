"""Favorite restaurants endpoints."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User
from app.core.dependencies import get_current_active_user
from app.schemas.restaurant import RestaurantResponse
from app.repositories.favorite import FavoriteRepository
from app.repositories.restaurant import RestaurantRepository

router = APIRouter()


@router.get("/", response_model=List[RestaurantResponse])
async def get_favorite_restaurants(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get user's favorite restaurants."""
    favorite_repo = FavoriteRepository(db)
    restaurants = await favorite_repo.get_user_favorites(current_user.id)
    return restaurants


@router.post("/{restaurant_id}", status_code=status.HTTP_201_CREATED)
async def add_favorite_restaurant(
    restaurant_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Add a restaurant to user's favorites."""
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(restaurant_id)

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    favorite_repo = FavoriteRepository(db)

    if await favorite_repo.is_favorite(current_user.id, restaurant_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Restaurant already in favorites",
        )

    await favorite_repo.add_favorite(current_user.id, restaurant_id)
    await db.commit()

    return {"message": "Restaurant added to favorites"}


@router.delete("/{restaurant_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_favorite_restaurant(
    restaurant_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Remove a restaurant from user's favorites."""
    favorite_repo = FavoriteRepository(db)
    removed = await favorite_repo.remove_favorite(
        current_user.id, restaurant_id
    )

    if not removed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not in favorites",
        )

    await db.commit()
    return None


@router.get("/check/{restaurant_id}")
async def check_favorite_restaurant(
    restaurant_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Check if a restaurant is in user's favorites."""
    favorite_repo = FavoriteRepository(db)
    is_favorite = await favorite_repo.is_favorite(
        current_user.id, restaurant_id
    )

    return {"is_favorite": is_favorite}
