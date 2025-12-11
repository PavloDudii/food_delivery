"""Dish endpoints."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User
from app.schemas.dish import DishCreate, DishUpdate, DishResponse
from app.repositories.dish import DishRepository
from app.repositories.restaurant import RestaurantRepository
from app.core.dependencies import get_current_restaurant_owner

router = APIRouter()


@router.post(
    "/", response_model=DishResponse, status_code=status.HTTP_201_CREATED
)
async def create_dish(
    dish_in: DishCreate,
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Create a new dish."""
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(dish_in.restaurant_id)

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

    dish_repo = DishRepository(db)
    dish_data = dish_in.model_dump()
    dish = await dish_repo.create(dish_data)
    await db.commit()

    return dish


@router.get("/restaurant/{restaurant_id}", response_model=List[DishResponse])
async def get_restaurant_dishes(
    restaurant_id: int,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    """Get all dishes for a restaurant."""
    dish_repo = DishRepository(db)
    dishes = await dish_repo.get_available_dishes(
        restaurant_id, skip=skip, limit=limit
    )
    return dishes


@router.get("/{dish_id}", response_model=DishResponse)
async def get_dish(
    dish_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get dish by ID."""
    dish_repo = DishRepository(db)
    dish = await dish_repo.get(dish_id)

    if not dish:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found"
        )

    return dish


@router.put("/{dish_id}", response_model=DishResponse)
async def update_dish(
    dish_id: int,
    dish_update: DishUpdate,
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Update dish."""
    dish_repo = DishRepository(db)
    dish = await dish_repo.get(dish_id)

    if not dish:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found"
        )

    # Check ownership
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(dish.restaurant_id)

    if (
        restaurant.owner_id != current_user.id
        and current_user.role.value != "admin"
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    update_data = dish_update.model_dump(exclude_unset=True)
    updated_dish = await dish_repo.update(dish, update_data)
    await db.commit()

    return updated_dish


@router.delete("/{dish_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_dish(
    dish_id: int,
    current_user: User = Depends(get_current_restaurant_owner),
    db: AsyncSession = Depends(get_db),
):
    """Delete dish."""
    dish_repo = DishRepository(db)
    dish = await dish_repo.get(dish_id)

    if not dish:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Dish not found"
        )

    # Check ownership
    restaurant_repo = RestaurantRepository(db)
    restaurant = await restaurant_repo.get(dish.restaurant_id)

    if (
        restaurant.owner_id != current_user.id
        and current_user.role.value != "admin"
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    await dish_repo.delete(dish_id)
    await db.commit()
