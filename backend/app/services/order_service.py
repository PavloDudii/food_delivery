"""Order service with business logic."""

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.order import Order, OrderItem, OrderStatus
from app.models.delivery import Delivery, DeliveryType
from app.repositories.order import OrderRepository
from app.repositories.dish import DishRepository
from app.repositories.restaurant import RestaurantRepository
from app.repositories.user import UserRepository
from app.schemas.order import OrderCreate
from app.services.delivery_strategy import DeliveryFactory
from app.services.notification_service import NotificationService
from app.services.loyalty_service import LoyaltyService
from app.services.geocoding_service import GeocodingService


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
        self.items_data.append(
            {
                "dish_id": dish_id,
                "quantity": quantity,
                "price": price,
                "subtotal": price * quantity,
            }
        )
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
        """Create a new order using Builder pattern with loyalty integration."""
        dish_repo = DishRepository(self.db)
        restaurant_repo = RestaurantRepository(self.db)
        user_repo = UserRepository(self.db)
        loyalty_service = LoyaltyService(self.db)

        # Get restaurant and user
        restaurant = await restaurant_repo.get(order_data.restaurant_id)
        if not restaurant:
            raise ValueError("Restaurant not found")

        user = await user_repo.get(customer_id)
        if not user:
            raise ValueError("User not found")

        # Geocode customer delivery address and update user location
        geocoding_service = GeocodingService()
        customer_coords = await geocoding_service.geocode_with_nominatim(
            order_data.delivery_address
        )
        if customer_coords:
            user.address = order_data.delivery_address
            user.latitude = customer_coords[0]
            user.longitude = customer_coords[1]
            await self.db.flush()

        # Build order using Builder pattern
        builder = OrderBuilder(self.db)
        builder.set_customer(customer_id)
        builder.set_restaurant(order_data.restaurant_id)
        builder.set_payment_method(order_data.payment_method.value)
        builder.set_delivery_address(order_data.delivery_address)

        if order_data.notes:
            builder.set_notes(order_data.notes)

        # Add items and calculate food subtotal
        food_subtotal = 0.0
        for item in order_data.items:
            dish = await dish_repo.get(item.dish_id)
            if not dish or not dish.is_available:
                raise ValueError(f"Dish {item.dish_id} not available")

            builder.add_item(item.dish_id, item.quantity, dish.price)
            food_subtotal += dish.price * item.quantity

        # Calculate delivery fee using Strategy pattern
        delivery_strategy = DeliveryFactory.get_delivery_strategy(
            delivery_type.value
        )
        base_delivery_fee = delivery_strategy.calculate_delivery_fee(
            restaurant.delivery_fee
        )

        # Apply loyalty discounts
        discount_amount = 0.0
        final_delivery_fee = base_delivery_fee

        # Calculate restaurant loyalty discount (5% after 10 orders)
        restaurant_discount = await loyalty_service.get_restaurant_discount(
            customer_id, restaurant.id
        )

        # Apply point discount if requested (10% for 50 points)
        point_discount = 0.0
        if order_data.use_loyalty_discount:
            if await loyalty_service.can_use_discount(user):
                user, point_discount = await loyalty_service.apply_discount(
                    user
                )
            else:
                raise ValueError("Not enough loyalty points for discount")

        # Calculate total discount on food
        total_discount_percent = point_discount + restaurant_discount
        discount_amount = food_subtotal * total_discount_percent

        # Free delivery for premium members
        if user.is_premium:
            final_delivery_fee = 0.0

        builder.calculate_totals(final_delivery_fee, discount_amount)

        # Build order
        order = await builder.build()

        # Award loyalty points (1 point per $1 spent on food, after discounts)
        discounted_food_total = food_subtotal - discount_amount
        points_earned = await loyalty_service.calculate_points_earned(
            discounted_food_total
        )
        await loyalty_service.award_points(user, points_earned)

        # Increment restaurant order count for loyalty tracking
        await loyalty_service.increment_restaurant_order_count(
            customer_id, restaurant.id
        )

        # Create delivery record with initial courier location at restaurant
        estimated_time = delivery_strategy.estimate_delivery_time(
            restaurant.average_delivery_time
        )

        delivery = Delivery(
            order_id=order.id,
            delivery_type=delivery_type,
            estimated_delivery_time=estimated_time,
            current_latitude=restaurant.latitude,
            current_longitude=restaurant.longitude,
            current_location=restaurant.address,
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
