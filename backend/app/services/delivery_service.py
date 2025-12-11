"""
Delivery service for managing delivery tracking and courier location updates.
Handles all business logic related to deliveries.
"""

from typing import Optional, Tuple
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException, status

from app.models.order import Order
from app.models.delivery import Delivery
from app.models.restaurant import Restaurant
from app.models.user import User
from app.services.geocoding_service import GeocodingService
from app.schemas.delivery import (
    DeliveryTrackingResponse,
    CourierLocationUpdate,
)


class DeliveryService:
    """Service for delivery operations."""

    def __init__(self, db: AsyncSession):
        """Initialize delivery service with database session."""
        self.db = db
        self.geocoding_service = GeocodingService()

    async def get_delivery_tracking(
        self, order_id: int, current_user: User
    ) -> DeliveryTrackingResponse:
        """
        Get real-time delivery tracking information for an order.

        Args:
            order_id: The order ID to track
            current_user: The user requesting tracking information

        Returns:
            DeliveryTrackingResponse with complete tracking data

        Raises:
            HTTPException: If order not found or user doesn't have access
        """
        order = await self._get_order(order_id)
        self._check_order_access(order, current_user)

        delivery = await self._get_delivery(order_id)
        restaurant = await self._get_restaurant(order.restaurant_id)
        customer = await self._get_customer(order.customer_id)

        route_path = await self._get_route_path(restaurant, customer)

        return DeliveryTrackingResponse(
            order_id=order.id,
            delivery_id=delivery.id,
            restaurant_name=restaurant.name,
            restaurant_address=restaurant.address,
            restaurant_latitude=restaurant.latitude or 49.8397,
            restaurant_longitude=restaurant.longitude or 24.0297,
            customer_address=order.delivery_address,
            customer_latitude=customer.latitude if customer else None,
            customer_longitude=customer.longitude if customer else None,
            courier_latitude=delivery.current_latitude,
            courier_longitude=delivery.current_longitude,
            current_location=delivery.current_location,
            route_path=route_path,
            order_status=order.status.value,
            estimated_delivery_time=(
                delivery.estimated_delivery_time.isoformat()
                if delivery.estimated_delivery_time
                else None
            ),
        )

    async def update_courier_location(
        self,
        delivery_id: int,
        location: CourierLocationUpdate,
        current_user: User,
    ) -> dict:
        """
        Update courier's current location.

        Args:
            delivery_id: The delivery ID
            location: New location data
            current_user: The courier user updating location

        Returns:
            Success message

        Raises:
            HTTPException: If not authorized or delivery not found
        """
        if current_user.role != "courier":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only couriers can update location",
            )

        delivery = await self._get_delivery_by_id(delivery_id)

        if delivery.courier_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not assigned to this delivery",
            )

        delivery.current_latitude = location.latitude
        delivery.current_longitude = location.longitude
        if location.current_location:
            delivery.current_location = location.current_location

        await self.db.commit()

        return {"message": "Location updated successfully"}

    async def move_courier_simulation(
        self, order_id: int, direction: str, current_user: User
    ) -> dict:
        """
        Move courier along route for simulation purposes.

        Args:
            order_id: The order ID
            direction: 'forward' or 'backward'
            current_user: The restaurant owner user

        Returns:
            Dict with movement details

        Raises:
            HTTPException: If not authorized or invalid direction
        """
        if direction not in ["forward", "backward"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Direction must be 'forward' or 'backward'",
            )

        order = await self._get_order(order_id)
        restaurant = await self._get_restaurant(order.restaurant_id)

        if restaurant.owner_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only restaurant owner can simulate courier movement",
            )

        delivery = await self._get_delivery(order_id)
        customer = await self._get_customer(order.customer_id)

        if (
            not delivery.current_latitude
            or not delivery.current_longitude
            or not customer
            or not customer.latitude
            or not customer.longitude
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Missing location data for route calculation",
            )

        new_progress, new_lat, new_lon = self._calculate_new_position(
            restaurant.latitude,
            restaurant.longitude,
            customer.latitude,
            customer.longitude,
            delivery.current_latitude,
            delivery.current_longitude,
            direction,
        )

        delivery.current_latitude = new_lat
        delivery.current_longitude = new_lon
        delivery.current_location = (
            f"En route ({int(new_progress * 100)}% complete)"
        )

        self._update_order_status_by_progress(order, new_progress)

        await self.db.commit()

        return {
            "message": "Courier moved successfully",
            "progress": new_progress,
            "latitude": new_lat,
            "longitude": new_lon,
            "status": order.status,
        }

    async def _get_order(self, order_id: int) -> Order:
        """Get order by ID."""
        result = await self.db.execute(
            select(Order).where(Order.id == order_id)
        )
        order = result.scalar_one_or_none()

        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Order not found"
            )

        return order

    def _check_order_access(self, order: Order, current_user: User) -> None:
        """Check if user has access to order."""
        if (
            current_user.role == "customer"
            and order.customer_id != current_user.id
        ):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have access to this order",
            )

    async def _get_delivery(self, order_id: int) -> Delivery:
        """Get delivery by order ID."""
        result = await self.db.execute(
            select(Delivery).where(Delivery.order_id == order_id)
        )
        delivery = result.scalar_one_or_none()

        if not delivery:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Delivery information not found",
            )

        return delivery

    async def _get_delivery_by_id(self, delivery_id: int) -> Delivery:
        """Get delivery by delivery ID."""
        result = await self.db.execute(
            select(Delivery).where(Delivery.id == delivery_id)
        )
        delivery = result.scalar_one_or_none()

        if not delivery:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Delivery not found",
            )

        return delivery

    async def _get_restaurant(self, restaurant_id: int) -> Restaurant:
        """Get restaurant by ID."""
        result = await self.db.execute(
            select(Restaurant).where(Restaurant.id == restaurant_id)
        )
        restaurant = result.scalar_one_or_none()

        if not restaurant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Restaurant not found",
            )

        return restaurant

    async def _get_customer(self, customer_id: int) -> Optional[User]:
        """Get customer by ID."""
        result = await self.db.execute(
            select(User).where(User.id == customer_id)
        )
        return result.scalar_one_or_none()

    async def _get_route_path(
        self, restaurant: Restaurant, customer: Optional[User]
    ) -> Optional[list[list[float]]]:
        """Get route path from restaurant to customer using routing API."""
        if (
            not restaurant.latitude
            or not restaurant.longitude
            or not customer
            or not customer.latitude
            or not customer.longitude
        ):
            return None

        route_points = await self.geocoding_service.get_route(
            restaurant.latitude,
            restaurant.longitude,
            customer.latitude,
            customer.longitude,
        )

        if route_points:
            return [[lat, lon] for lat, lon in route_points]

        return None

    def _calculate_new_position(
        self,
        start_lat: float,
        start_lon: float,
        end_lat: float,
        end_lon: float,
        current_lat: float,
        current_lon: float,
        direction: str,
    ) -> Tuple[float, float, float]:
        """
        Calculate new courier position along route.

        Returns:
            Tuple of (progress, new_latitude, new_longitude)
        """
        step_size = 0.1

        if current_lat == start_lat and current_lon == start_lon:
            current_progress = 0.0
        elif current_lat == end_lat and current_lon == end_lon:
            current_progress = 1.0
        else:
            total_distance = self.geocoding_service.calculate_distance(
                start_lat, start_lon, end_lat, end_lon
            )
            current_distance = self.geocoding_service.calculate_distance(
                start_lat, start_lon, current_lat, current_lon
            )
            current_progress = (
                current_distance / total_distance
                if total_distance > 0
                else 0.0
            )

        if direction == "forward":
            new_progress = min(1.0, current_progress + step_size)
        else:
            new_progress = max(0.0, current_progress - step_size)

        new_lat = start_lat + (end_lat - start_lat) * new_progress
        new_lon = start_lon + (end_lon - start_lon) * new_progress

        return new_progress, new_lat, new_lon

    def _update_order_status_by_progress(
        self, order: Order, progress: float
    ) -> None:
        """Update order status based on delivery progress."""
        if progress == 0.0:
            order.status = "preparing"
        elif progress < 1.0:
            order.status = "delivering"
        else:
            order.status = "delivered"
