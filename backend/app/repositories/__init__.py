"""
Repository pattern implementation for data access abstraction.
Implements Repository pattern (GRASP Information Expert).
"""

from app.repositories.base import BaseRepository
from app.repositories.user import UserRepository
from app.repositories.restaurant import RestaurantRepository
from app.repositories.dish import DishRepository
from app.repositories.order import OrderRepository

__all__ = [
    "BaseRepository",
    "UserRepository",
    "RestaurantRepository",
    "DishRepository",
    "OrderRepository",
]
