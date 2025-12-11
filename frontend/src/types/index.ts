export interface User {
  id: number;
  email: string;
  username: string;
  full_name?: string;
  phone?: string;
  address?: string;
  role: 'customer' | 'restaurant_owner' | 'admin' | 'courier';
  loyalty_points: number;
  is_premium: boolean;
  premium_until?: string;
  is_active: boolean;
  created_at: string;
}

export interface Restaurant {
  id: number;
  name: string;
  description?: string;
  cuisine_type: string;
  address?: string;
  phone?: string;
  rating: number;
  review_count: number;
  average_delivery_time: number;
  min_order_amount: number;
  delivery_fee: number;
  is_active: boolean;
  is_accepting_orders: boolean;
  owner_id: number;
  created_at: string;
}

export interface Dish {
  id: number;
  name: string;
  description?: string;
  price: number;
  category: string;
  image_url?: string;
  is_available: boolean;
  restaurant_id: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  dish_id: number;
  quantity: number;
  price: number;
  subtotal: number;
  dish_name?: string;
}

export interface Order {
  id: number;
  customer_id: number;
  restaurant_id: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  is_paid: boolean;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  delivery_address: string;
  notes?: string;
  cancellation_reason?: string;
  restaurant_name?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'delivering'
  | 'delivered'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'cash' | 'online' | 'card';

export type DeliveryType = 'standard' | 'express' | 'pickup';

export interface CartItem extends Dish {
  quantity: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  full_name?: string;
  phone?: string;
  role?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface Review {
  id: number;
  rating: number;
  comment?: string;
  restaurant_id: number;
  user_id: number;
  username: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewCreate {
  rating: number;
  comment?: string;
  restaurant_id: number;
}

export interface ReviewUpdate {
  rating?: number;
  comment?: string;
}

export interface LoyaltyStats {
  loyalty_points: number;
  is_premium: boolean;
  can_buy_premium: boolean;
  can_use_discount: boolean;
  restaurant_stats: {
    restaurant_id: number;
    order_count: number;
    has_discount: boolean;
  }[];
  premium_card_cost: number;
  discount_cost: number;
  discount_percentage: number;
  restaurant_loyalty_orders: number;
  restaurant_loyalty_discount: number;
}

export interface LoyaltyDiscountResponse {
  point_discount: number;
  restaurant_discount: number;
  total_discount: number;
  discount_amount: number;
  free_delivery: boolean;
  points_available: number;
  can_use_points: boolean;
  can_buy_premium: boolean;
}
