"""Order service with business logic."""
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import Order, OrderItem, OrderStatus
from app.models.dish import Dish
from app.models.delivery import Delivery, DeliveryType
from app.repositories.order import OrderRepository
from app.repositories.dish import DishRepository
from app.repositories.restaurant import RestaurantRepository
from app.schemas.order import OrderCreate, OrderItemCreate
from app.services.payment_strategy import PaymentFactory
from app.services.delivery_strategy import DeliveryFactory
from app.services.notification_service import NotificationService


class OrderBuilder:
    """Builder for constructing complex orders."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.order_data = {}
        self.items_data = []

    def set_customer(self, customer_id: int):
        """Set customer for order."""
        self.order_data["customer_id"] = customer_id
        return self

    def set_restaurant(self, restaurant_id: int):
        """Set restaurant for order."""
        self.order_data["restaurant_id"] = restaurant_id
        return self

    def set_payment_method(self, payment_method: str):
        """Set payment method for order."""
        self.order_data["payment_method"] = payment_method
        return self

    def set_delivery_address(self, address: str):
        """Set delivery address for order."""
        self.order_data["delivery_address"] = address
        return self

    def set_notes(self, notes: str):
        """Set notes for order."""
        self.order_data["notes"] = notes
        return self

    def add_item(self, dish_id: int, quantity: int, price: float):
        """Add item to order."""
        self.items_data.append({
            "dish_id": dish_id,
            "quantity": quantity,
            "price": price,
            "subtotal": price * quantity,
        })
        return self

    def calculate_totals(self, delivery_fee: float, discount: float = 0.0):
        """Calculate order totals."""
        subtotal = sum(item["subtotal"] for item in self.items_data)
        self.order_data["subtotal"] = subtotal
        self.order_data["delivery_fee"] = delivery_fee
        self.order_data["discount"] = discount
        self.order_data["total"] = subtotal + delivery_fee - discount
        return self

    async def build(self) -> Order:
        """Build and create the order."""
        order_repo = OrderRepository(self.db)

        # Create order
        order = await order_repo.create(self.order_data)

        # Create order items
        for item_data in self.items_data:
            item_data["order_id"] = order.id
            order_item = OrderItem(**item_data)
            self.db.add(order_item)

        await self.db.flush()
        await self.db.refresh(order)

        return order


class OrderService:
    """Service for order business logic."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.notification_service = NotificationService()

    async def create_order(
        self,
        customer_id: int,
        order_data: OrderCreate,
        delivery_type: DeliveryType = DeliveryType.STANDARD,
    ) -> Order:
        """Create a new order using Builder pattern."""
        dish_repo = DishRepository(self.db)
        restaurant_repo = RestaurantRepository(self.db)

        # Get restaurant
        restaurant = await restaurant_repo.get(order_data.restaurant_id)
        if not restaurant:
            raise ValueError("Restaurant not found")

        # Build order using Builder pattern
        builder = OrderBuilder(self.db)
        builder.set_customer(customer_id)
        builder.set_restaurant(order_data.restaurant_id)
        builder.set_payment_method(order_data.payment_method.value)
        builder.set_delivery_address(order_data.delivery_address)

        if order_data.notes:
            builder.set_notes(order_data.notes)

        # Add items and calculate totals
        for item in order_data.items:
            dish = await dish_repo.get(item.dish_id)
            if not dish or not dish.is_available:
                raise ValueError(f"Dish {item.dish_id} not available")

            builder.add_item(item.dish_id, item.quantity, dish.price)

        # Calculate delivery fee using Strategy pattern
        delivery_strategy = DeliveryFactory.get_delivery_strategy(delivery_type.value)
        delivery_fee = delivery_strategy.calculate_delivery_fee(restaurant.delivery_fee)

        builder.calculate_totals(delivery_fee)

        # Build order
        order = await builder.build()

        # Create delivery record
        estimated_time = delivery_strategy.estimate_delivery_time(
            restaurant.average_delivery_time
        )

        delivery = Delivery(
            order_id=order.id,
            delivery_type=delivery_type,
            estimated_delivery_time=estimated_time,
        )
        self.db.add(delivery)

        await self.db.flush()

        return order

    async def update_order_status(
        self, order_id: int, new_status: OrderStatus
    ) -> Order:
        """Update order status and notify observers."""
        order_repo = OrderRepository(self.db)
        order = await order_repo.get_with_items(order_id)

        if not order:
            raise ValueError("Order not found")

        old_status = order.status
        order = await order_repo.update_status(order, new_status)

        # Notify observers about status change
        await self.notification_service.notify(order, old_status, new_status)

        return order
