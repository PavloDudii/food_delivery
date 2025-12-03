"""Order repository for data access."""
from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.order import Order, OrderItem, OrderStatus
from app.repositories.base import BaseRepository


class OrderRepository(BaseRepository[Order]):
    """Order repository with custom queries."""

    def __init__(self, db: AsyncSession):
        super().__init__(Order, db)

    async def get_with_items(self, order_id: int) -> Order | None:
        """Get order with all items loaded."""
        result = await self.db.execute(
            select(Order)
            .where(Order.id == order_id)
            .options(selectinload(Order.items))
        )
        return result.scalars().first()

    async def get_by_customer(
        self, customer_id: int, skip: int = 0, limit: int = 100
    ) -> List[Order]:
        """Get orders by customer ID."""
        result = await self.db.execute(
            select(Order)
            .where(Order.customer_id == customer_id)
            .options(selectinload(Order.items))
            .order_by(Order.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_by_restaurant(
        self, restaurant_id: int, skip: int = 0, limit: int = 100
    ) -> List[Order]:
        """Get orders by restaurant ID."""
        result = await self.db.execute(
            select(Order)
            .where(Order.restaurant_id == restaurant_id)
            .options(selectinload(Order.items))
            .order_by(Order.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_by_status(
        self, status: OrderStatus, skip: int = 0, limit: int = 100
    ) -> List[Order]:
        """Get orders by status."""
        result = await self.db.execute(
            select(Order)
            .where(Order.status == status)
            .options(selectinload(Order.items))
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def update_status(self, order: Order, status: OrderStatus) -> Order:
        """Update order status."""
        order.status = status
        await self.db.flush()
        await self.db.refresh(order)
        return order
