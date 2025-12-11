"""Order endpoints."""

import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import get_db
from app.models.user import User
from app.models.order import OrderStatus
from app.models.delivery import DeliveryType
from app.schemas.order import OrderCreate, OrderResponse, OrderUpdate
from app.repositories.order import OrderRepository
from app.services.order_service import OrderService
from app.core.dependencies import get_current_active_user

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post(
    "/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED
)
async def create_order(
    order_in: OrderCreate,
    delivery_type: DeliveryType = DeliveryType.STANDARD,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new order."""
    logger.info(
        f"Creating order for {current_user.username} (ID: {current_user.id}), "
        f"restaurant: {order_in.restaurant_id}, type: {delivery_type.value}"
    )
    try:
        order_service = OrderService(db)
        order = await order_service.create_order(
            customer_id=current_user.id,
            order_data=order_in,
            delivery_type=delivery_type,
        )
        await db.commit()
        await db.refresh(order)

        # Reload with items
        order_repo = OrderRepository(db)
        order = await order_repo.get_with_items(order.id)

        logger.info(
            f"Order created successfully: ID {order.id}, total: ${order.total}"
        )
        return order

    except ValueError as e:
        logger.error(
            f"Order creation failed for user {current_user.id}: {str(e)}"
        )
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )


@router.get("/my", response_model=List[OrderResponse])
async def get_my_orders(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user's orders."""
    order_repo = OrderRepository(db)
    orders = await order_repo.get_by_customer(
        current_user.id, skip=skip, limit=limit
    )
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get order by ID."""
    order_repo = OrderRepository(db)
    order = await order_repo.get_with_items(order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found"
        )

    if (
        order.customer_id != current_user.id
        and current_user.role.value
        not in [
            "admin",
            "restaurant_owner",
        ]
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    return order


@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    status_update: OrderUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update order status."""
    if current_user.role.value not in ["admin", "restaurant_owner"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    order_repo = OrderRepository(db)
    order = await order_repo.get_with_items(order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found"
        )

    if current_user.role.value == "restaurant_owner":
        from app.repositories.restaurant import RestaurantRepository

        restaurant_repo = RestaurantRepository(db)
        restaurant = await restaurant_repo.get(order.restaurant_id)

        if restaurant and restaurant.owner_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only update orders for your own restaurants",
            )

    try:
        order_service = OrderService(db)
        update_data = {}

        if status_update.status:
            order = await order_service.update_order_status(
                order_id, status_update.status
            )

            # If cancelling, require a reason
            if status_update.status == OrderStatus.CANCELLED:
                if not status_update.cancellation_reason:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Cancellation reason is required when cancelling an order",
                    )
                update_data["cancellation_reason"] = (
                    status_update.cancellation_reason
                )

        if status_update.is_paid is not None:
            update_data["is_paid"] = status_update.is_paid

        if update_data:
            order = await order_repo.update(order, update_data)

        await db.commit()
        await db.refresh(order)

        return order

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )


@router.get("/restaurant/{restaurant_id}", response_model=List[OrderResponse])
async def get_restaurant_orders(
    restaurant_id: int,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get orders for a specific restaurant (restaurant owner only)."""
    if current_user.role.value not in ["admin", "restaurant_owner"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only restaurant owners can access restaurant orders",
        )

    # Verify ownership
    if current_user.role.value == "restaurant_owner":
        from app.repositories.restaurant import RestaurantRepository

        restaurant_repo = RestaurantRepository(db)
        restaurant = await restaurant_repo.get(restaurant_id)

        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Restaurant not found",
            )

        if restaurant.owner_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view orders for your own restaurants",
            )

    order_repo = OrderRepository(db)
    orders = await order_repo.get_by_restaurant(
        restaurant_id, skip=skip, limit=limit
    )
    return orders


@router.put("/{order_id}/complete", response_model=OrderResponse)
async def complete_order(
    order_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Customer confirms delivery completion."""
    order_repo = OrderRepository(db)
    order = await order_repo.get_with_items(order_id)

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found"
        )

    # Only the customer who placed the order can complete it
    if order.customer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only complete your own orders",
        )

    # Order must be in delivered status
    if order.status != OrderStatus.DELIVERED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order can only be completed when it's in delivered status",
        )

    try:
        order_service = OrderService(db)
        order = await order_service.update_order_status(
            order_id, OrderStatus.COMPLETED
        )
        await db.commit()
        await db.refresh(order)

        return order

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )


@router.post(
    "/{order_id}/reorder",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
)
async def reorder(
    order_id: int,
    delivery_type: DeliveryType = DeliveryType.STANDARD,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Reorder - create a new order based on a previous one."""
    order_repo = OrderRepository(db)
    original_order = await order_repo.get_with_items(order_id)

    if not original_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found"
        )

    # Check ownership
    if original_order.customer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )

    # Create new order with same items
    from app.schemas.order import OrderItemCreate

    items = [
        OrderItemCreate(dish_id=item.dish_id, quantity=item.quantity)
        for item in original_order.items
    ]

    order_create = OrderCreate(
        restaurant_id=original_order.restaurant_id,
        payment_method=original_order.payment_method,
        delivery_address=original_order.delivery_address,
        notes=original_order.notes,
        items=items,
    )

    try:
        order_service = OrderService(db)
        new_order = await order_service.create_order(
            customer_id=current_user.id,
            order_data=order_create,
            delivery_type=delivery_type,
        )
        await db.commit()
        await db.refresh(new_order)

        # Reload with items
        new_order = await order_repo.get_with_items(new_order.id)

        return new_order

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(e)
        )
