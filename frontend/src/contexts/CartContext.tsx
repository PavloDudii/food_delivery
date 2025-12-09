import React, { createContext, useContext, useState, useEffect } from 'react';
import type { CartItem, Dish } from '../types';
import { useAuth } from './AuthContext';
import AuthModal from '../components/Modal/AuthModal';

interface CartContextType {
  items: CartItem[];
  addItem: (dish: Dish, quantity?: number) => void;
  removeItem: (dishId: number) => void;
  updateQuantity: (dishId: number, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  restaurantId: number | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<number | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user } = useAuth();

  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const { items: savedItems, restaurantId: savedRestaurantId } = JSON.parse(savedCart);
      setItems(savedItems);
      setRestaurantId(savedRestaurantId);
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (items.length > 0) {
      localStorage.setItem('cart', JSON.stringify({ items, restaurantId }));
    } else {
      localStorage.removeItem('cart');
    }
  }, [items, restaurantId]);

  const addItem = (dish: Dish, quantity = 1) => {
    // Check if user is authenticated
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    // Check if adding from different restaurant
    if (restaurantId && restaurantId !== dish.restaurant_id) {
      if (
        !window.confirm(
          'Your cart contains items from another restaurant. Do you want to clear it and add this item?'
        )
      ) {
        return;
      }
      setItems([]);
    }

    setRestaurantId(dish.restaurant_id);

    setItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.id === dish.id);
      if (existingItem) {
        return prevItems.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prevItems, { ...dish, quantity }];
    });
  };

  const removeItem = (dishId: number) => {
    setItems((prevItems) => {
      const newItems = prevItems.filter((item) => item.id !== dishId);
      if (newItems.length === 0) {
        setRestaurantId(null);
      }
      return newItems;
    });
  };

  const updateQuantity = (dishId: number, quantity: number) => {
    if (quantity <= 0) {
      removeItem(dishId);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) => (item.id === dishId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    setRestaurantId(null);
  };

  const getTotal = () => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getItemCount = () => {
    return items.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getTotal,
        getItemCount,
        restaurantId,
      }}
    >
      {children}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </CartContext.Provider>
  );
};
