"""Loyalty system using Decorator pattern for premium features."""

from abc import ABC, abstractmethod
from app.models.user import User


class UserService(ABC):
    """Abstract user service interface."""

    @abstractmethod
    def get_delivery_fee(self, base_fee: float) -> float:
        """Calculate delivery fee for user."""
        pass

    @abstractmethod
    def get_discount_rate(self) -> float:
        """Get discount rate for user."""
        pass

    @abstractmethod
    def get_loyalty_points_multiplier(self) -> float:
        """Get loyalty points multiplier."""
        pass


class BasicUserService(UserService):
    """Basic user service with standard features."""

    def __init__(self, user: User):
        self.user = user

    def get_delivery_fee(self, base_fee: float) -> float:
        """Standard delivery fee."""
        return base_fee

    def get_discount_rate(self) -> float:
        """No discount for basic users."""
        return 0.0

    def get_loyalty_points_multiplier(self) -> float:
        """Standard points multiplier."""
        return 1.0


class PremiumUserDecorator(UserService):
    """Decorator adding premium features."""

    def __init__(self, user_service: UserService):
        self._user_service = user_service

    def get_delivery_fee(self, base_fee: float) -> float:
        """Free delivery for premium users."""
        return 0.0

    def get_discount_rate(self) -> float:
        """5% discount for premium users."""
        return 0.05

    def get_loyalty_points_multiplier(self) -> float:
        """2x loyalty points for premium users."""
        return self._user_service.get_loyalty_points_multiplier() * 2.0


class VIPUserDecorator(UserService):
    """Decorator adding VIP features."""

    def __init__(self, user_service: UserService):
        self._user_service = user_service

    def get_delivery_fee(self, base_fee: float) -> float:
        """Free delivery for VIP users."""
        return 0.0

    def get_discount_rate(self) -> float:
        """10% discount for VIP users."""
        return 0.10

    def get_loyalty_points_multiplier(self) -> float:
        """3x loyalty points for VIP users."""
        return self._user_service.get_loyalty_points_multiplier() * 3.0


class UserServiceFactory:
    """Factory for creating user services with appropriate decorators."""

    @staticmethod
    def create_user_service(user: User) -> UserService:
        """Create user service based on user's membership level."""
        service = BasicUserService(user)

        if user.is_premium:
            service = PremiumUserDecorator(service)

        # Future: Add VIP decorator for highest tier
        # if user.is_vip:
        #     service = VIPUserDecorator(service)

        return service
