"""Order endpoints."""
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
from app.api.dependencies import get_current_active_user

router = APIRouter()


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_in: OrderCreate,
    delivery_type: DeliveryType = DeliveryType.STANDARD,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new order."""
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

        return order

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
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
    orders = await order_repo.get_by_customer(current_user.id, skip=skip, limit=limit)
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
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    # Check permissions
    if order.customer_id != current_user.id and current_user.role.value not in ["admin", "restaurant_owner"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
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
            detail="Not enough permissions"
        )

    try:
        order_service = OrderService(db)

        if status_update.status:
            order = await order_service.update_order_status(order_id, status_update.status)

        if status_update.is_paid is not None:
            order_repo = OrderRepository(db)
            order = await order_repo.get_with_items(order_id)
            order = await order_repo.update(order, {"is_paid": status_update.is_paid})

        await db.commit()
        await db.refresh(order)

        return order

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.post("/{order_id}/reorder", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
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
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )

    # Check ownership
    if original_order.customer_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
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
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
