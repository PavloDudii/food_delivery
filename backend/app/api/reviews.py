"""Review endpoints."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User, UserRole
from app.schemas.review import ReviewCreate, ReviewUpdate, ReviewResponse
from app.repositories.review import ReviewRepository
from app.repositories.restaurant import RestaurantRepository
from app.core.dependencies import get_current_active_user

router = APIRouter()


@router.post(
    "/", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED
)
async def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Create a new review for a restaurant.
    Only customers can create reviews (not restaurant owners or admins).
    """
    # Check if user is a customer
    if current_user.role != UserRole.CUSTOMER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only customers can leave reviews",
        )

    review_repo = ReviewRepository(db)
    restaurant_repo = RestaurantRepository(db)

    # Check if restaurant exists
    restaurant = await restaurant_repo.get(review_in.restaurant_id)
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    # Check if user already reviewed this restaurant
    existing_review = await review_repo.get_user_review_for_restaurant(
        current_user.id, review_in.restaurant_id
    )
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already reviewed this restaurant",
        )

    # Create review
    review_data = review_in.model_dump()
    review_data["user_id"] = current_user.id

    review = await review_repo.create(review_data)
    await db.flush()

    # Update restaurant rating
    await review_repo.update_restaurant_rating(review_in.restaurant_id)
    await db.commit()

    # Reload with user data
    await db.refresh(review)

    # Create response with username
    response = ReviewResponse(
        id=review.id,
        rating=review.rating,
        comment=review.comment,
        restaurant_id=review.restaurant_id,
        user_id=review.user_id,
        username=current_user.username,
        created_at=review.created_at,
        updated_at=review.updated_at,
    )

    return response


@router.get("/restaurant/{restaurant_id}", response_model=List[ReviewResponse])
async def get_restaurant_reviews(
    restaurant_id: int,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
):
    """Get all reviews for a restaurant."""
    review_repo = ReviewRepository(db)
    restaurant_repo = RestaurantRepository(db)

    # Check if restaurant exists
    restaurant = await restaurant_repo.get(restaurant_id)
    if not restaurant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    reviews = await review_repo.get_by_restaurant(
        restaurant_id, skip=skip, limit=limit
    )

    # Convert to response format
    response_reviews = []
    for review in reviews:
        response_reviews.append(
            ReviewResponse(
                id=review.id,
                rating=review.rating,
                comment=review.comment,
                restaurant_id=review.restaurant_id,
                user_id=review.user_id,
                username=review.user.username,
                created_at=review.created_at,
                updated_at=review.updated_at,
            )
        )

    return response_reviews


@router.get("/my", response_model=List[ReviewResponse])
async def get_my_reviews(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user's reviews."""
    review_repo = ReviewRepository(db)
    reviews = await review_repo.get_by_user(
        current_user.id, skip=skip, limit=limit
    )

    # Convert to response format
    response_reviews = []
    for review in reviews:
        response_reviews.append(
            ReviewResponse(
                id=review.id,
                rating=review.rating,
                comment=review.comment,
                restaurant_id=review.restaurant_id,
                user_id=review.user_id,
                username=current_user.username,
                created_at=review.created_at,
                updated_at=review.updated_at,
            )
        )

    return response_reviews


@router.put("/{review_id}", response_model=ReviewResponse)
async def update_review(
    review_id: int,
    review_update: ReviewUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a review."""
    review_repo = ReviewRepository(db)
    review = await review_repo.get(review_id)

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Review not found"
        )

    # Check ownership
    if review.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    update_data = review_update.model_dump(exclude_unset=True)
    updated_review = await review_repo.update(review, update_data)
    await db.flush()

    # Update restaurant rating if rating changed
    if "rating" in update_data:
        await review_repo.update_restaurant_rating(review.restaurant_id)

    await db.commit()
    await db.refresh(updated_review)

    response = ReviewResponse(
        id=updated_review.id,
        rating=updated_review.rating,
        comment=updated_review.comment,
        restaurant_id=updated_review.restaurant_id,
        user_id=updated_review.user_id,
        username=current_user.username,
        created_at=updated_review.created_at,
        updated_at=updated_review.updated_at,
    )

    return response


@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_review(
    review_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a review."""
    review_repo = ReviewRepository(db)
    review = await review_repo.get(review_id)

    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Review not found"
        )

    # Check ownership (or admin)
    if (
        review.user_id != current_user.id
        and current_user.role != UserRole.ADMIN
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    restaurant_id = review.restaurant_id
    await review_repo.delete(review_id)
    await db.flush()

    # Update restaurant rating
    await review_repo.update_restaurant_rating(restaurant_id)
    await db.commit()
