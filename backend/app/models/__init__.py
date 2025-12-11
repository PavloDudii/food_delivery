"""
Database models for the food delivery service.
Following SOLID principles and implementing proper domain modeling.
"""

from app.models.user import User
from app.models.restaurant import Restaurant
from app.models.dish import Dish
from app.models.order import Order, OrderItem, OrderStatus
from app.models.delivery import Delivery, DeliveryType
from app.models.review import Review
from app.models.user_restaurant_stats import UserRestaurantStats
from app.models.favorite_restaurant import FavoriteRestaurant

__all__ = [
    "User",
    "Restaurant",
    "Dish",
    "Order",
    "OrderItem",
    "OrderStatus",
    "Delivery",
    "DeliveryType",
    "Review",
    "UserRestaurantStats",
    "FavoriteRestaurant",
]
