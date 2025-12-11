"""Restaurant endpoints."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User
from app.schemas.restaurant import (
    RestaurantCreate,
    RestaurantUpdate,
    RestaurantResponse,
    RestaurantFilter,
)
from app.repositories.restaurant import RestaurantRepository
from app.core.dependencies import (
    get_current_restaurant_owner,
)

router = APIRouter()


@router.post(
    "/", response_model=RestaurantResponse, status_code=status.HTTP_201_CREATED
)
async def create_restaurant(
    restaurant_in: RestaurantCreate,
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Create a new restaurant."""
    restaurant_repo = RestaurantRepository(db)

    restaurant_data = restaurant_in.model_dump()
    restaurant_data["owner_id"] = current_user.id

    restaurant = await restaurant_repo.create(restaurant_data)
    await db.commit()

    return restaurant


@router.get("/", response_model=List[RestaurantResponse])
async def get_restaurants(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    """Get all active restaurants."""
    restaurant_repo = RestaurantRepository(db)
    restaurants = await restaurant_repo.get_all(skip=skip, limit=limit)
    return restaurants


@router.post("/filter", response_model=List[RestaurantResponse])
async def filter_restaurants(
    filters: RestaurantFilter,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    """Filter restaurants by criteria."""
    restaurant_repo = RestaurantRepository(db)

    restaurants = await restaurant_repo.filter_restaurants(
        cuisine_type=filters.cuisine_type,
        min_rating=filters.min_rating,
        max_delivery_time=filters.max_delivery_time,
        max_delivery_fee=filters.max_delivery_fee,
        skip=skip,
        limit=limit,
    )

    return restaurants


@router.get("/my", response_model=List[RestaurantResponse])
async def get_my_restaurants(
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Get current user's restaurants."""
    restaurant_repo = RestaurantRepository(db)
    restaurants = await restaurant_repo.get_by_owner(current_user.id)
    return restaurants


@router.get("/{restaurant_id}", response_model=RestaurantResponse)
async def get_restaurant(
    restaurant_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get restaurant by ID."""
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(restaurant_id)

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    return restaurant


@router.put("/{restaurant_id}", response_model=RestaurantResponse)
async def update_restaurant(
    restaurant_id: int,
    restaurant_update: RestaurantUpdate,
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Update restaurant."""
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(restaurant_id)

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    # Check ownership
    if (
        restaurant.owner_id != current_user.id
        and current_user.role.value != "admin"
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    update_data = restaurant_update.model_dump(exclude_unset=True)
    updated_restaurant = await restaurant_repo.update(restaurant, update_data)
    await db.commit()

    return updated_restaurant


@router.delete("/{restaurant_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_restaurant(
    restaurant_id: int,
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Delete restaurant."""
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(restaurant_id)

    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    # Check ownership
    if (
        restaurant.owner_id != current_user.id
        and current_user.role.value != "admin"
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    await restaurant_repo.delete(restaurant_id)
    await db.commit()
