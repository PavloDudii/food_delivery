"""Notification service using Observer pattern."""

from abc import ABC, abstractmethod
from typing import List
from app.models.order import Order, OrderStatus


class OrderObserver(ABC):
    """Abstract observer for order status changes."""

    @abstractmethod
    async def update(
        self, order: Order, old_status: OrderStatus, new_status: OrderStatus
    ):
        """Handle order status change notification."""
        pass


class EmailNotification(OrderObserver):
    """Email notification observer."""

    async def update(
        self, order: Order, old_status: OrderStatus, new_status: OrderStatus
    ):
        """Send email notification on order status change."""
        # In real application, integrate with email service
        print(
            f"Email: Order #{order.id} status changed from {old_status} to {new_status}"
        )


class SMSNotification(OrderObserver):
    """SMS notification observer."""

    async def update(
        self, order: Order, old_status: OrderStatus, new_status: OrderStatus
    ):
        """Send SMS notification on order status change."""
        # In real application, integrate with SMS service
        print(f"SMS: Order #{order.id} is now {new_status}")


class PushNotification(OrderObserver):
    """Push notification observer."""

    async def update(
        self, order: Order, old_status: OrderStatus, new_status: OrderStatus
    ):
        """Send push notification on order status change."""
        # In real application, integrate with push notification service
        print(f"Push: Your order #{order.id} is {new_status}")


class NotificationService:
    """Service for managing order notifications."""

    def __init__(self):
        self._observers: List[OrderObserver] = []
        self._initialize_observers()

    def _initialize_observers(self):
        """Initialize default observers."""
        self.attach(EmailNotification())
        self.attach(SMSNotification())
        self.attach(PushNotification())

    def attach(self, observer: OrderObserver):
        """Attach an observer."""
        if observer not in self._observers:
            self._observers.append(observer)

    def detach(self, observer: OrderObserver):
        """Detach an observer."""
        if observer in self._observers:
            self._observers.remove(observer)

    async def notify(
        self, order: Order, old_status: OrderStatus, new_status: OrderStatus
    ):
        """Notify all observers about order status change."""
        for observer in self._observers:
            await observer.update(order, old_status, new_status)
