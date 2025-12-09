"""Order repository for data access."""
from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload, joinedload

from app.models.order import Order, OrderItem, OrderStatus
from app.models.dish import Dish
from app.models.restaurant import Restaurant
from app.repositories.base import BaseRepository


class OrderRepository(BaseRepository[Order]):
    """Order repository with custom queries."""

    def __init__(self, db: AsyncSession):
        super().__init__(Order, db)

    async def _enrich_order_with_names(self, order: Order) -> Order:
        """Enrich order with dish names and restaurant name."""
        # Get restaurant name
        restaurant_result = await self.db.execute(
            select(Restaurant.name).where(Restaurant.id == order.restaurant_id)
        )
        restaurant_name = restaurant_result.scalar_one_or_none()
        if restaurant_name:
            order.restaurant_name = restaurant_name

        # Get dish names for all items
        if order.items:
            dish_ids = [item.dish_id for item in order.items]
            dishes_result = await self.db.execute(
                select(Dish.id, Dish.name).where(Dish.id.in_(dish_ids))
            )
            dish_names = {dish_id: dish_name for dish_id, dish_name in dishes_result.all()}

            for item in order.items:
                item.dish_name = dish_names.get(item.dish_id)

        return order

    async def _enrich_orders_with_names(self, orders: List[Order]) -> List[Order]:
        """Enrich multiple orders with dish names and restaurant names."""
        for order in orders:
            await self._enrich_order_with_names(order)
        return orders

    async def get_with_items(self, order_id: int) -> Order | None:
        """Get order with all items loaded."""
        result = await self.db.execute(
            select(Order)
            .where(Order.id == order_id)
            .options(selectinload(Order.items))
        )
        order = result.scalars().first()
        if order:
            order = await self._enrich_order_with_names(order)
        return order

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
        orders = list(result.scalars().all())
        return await self._enrich_orders_with_names(orders)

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
        orders = list(result.scalars().all())
        return await self._enrich_orders_with_names(orders)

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
