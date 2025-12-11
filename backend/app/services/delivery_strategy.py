"""Delivery strategies for different delivery types."""

from abc import ABC, abstractmethod
from datetime import datetime, timedelta


class DeliveryStrategy(ABC):
    """Abstract delivery strategy interface."""

    @abstractmethod
    def calculate_delivery_fee(
        self, base_fee: float, distance: float = 0
    ) -> float:
        """Calculate delivery fee based on strategy."""
        pass

    @abstractmethod
    def estimate_delivery_time(self, base_time: int) -> datetime:
        """Estimate delivery time based on strategy."""
        pass


class StandardDelivery(DeliveryStrategy):
    """Standard delivery strategy."""

    def calculate_delivery_fee(
        self, base_fee: float, distance: float = 0
    ) -> float:
        """Calculate standard delivery fee."""
        return base_fee

    def estimate_delivery_time(self, base_time: int) -> datetime:
        """Estimate standard delivery time."""
        return datetime.utcnow() + timedelta(minutes=base_time)


class ExpressDelivery(DeliveryStrategy):
    """Express delivery strategy with premium fee."""

    def calculate_delivery_fee(
        self, base_fee: float, distance: float = 0
    ) -> float:
        """Calculate express delivery fee (1.5x base fee)."""
        return base_fee * 1.5

    def estimate_delivery_time(self, base_time: int) -> datetime:
        """Estimate express delivery time (half of standard time)."""
        return datetime.utcnow() + timedelta(minutes=base_time // 2)


class PickupDelivery(DeliveryStrategy):
    """Pickup delivery strategy with no delivery fee."""

    def calculate_delivery_fee(
        self, base_fee: float, distance: float = 0
    ) -> float:
        """No delivery fee for pickup."""
        return 0.0

    def estimate_delivery_time(self, base_time: int) -> datetime:
        """Estimate pickup ready time."""
        return datetime.utcnow() + timedelta(minutes=base_time)


class DeliveryFactory:
    """Factory for creating delivery strategy instances."""

    @staticmethod
    def get_delivery_strategy(delivery_type: str) -> DeliveryStrategy:
        """Get delivery strategy based on delivery type."""
        strategies = {
            "standard": StandardDelivery,
            "express": ExpressDelivery,
            "pickup": PickupDelivery,
        }

        strategy_class = strategies.get(delivery_type.lower())
        if not strategy_class:
            raise ValueError(f"Unsupported delivery type: {delivery_type}")

        return strategy_class()
