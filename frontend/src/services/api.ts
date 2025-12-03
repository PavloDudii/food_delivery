import axios from 'axios';
import type {
  User,
  Restaurant,
  Dish,
  Order,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  DeliveryType,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const formData = new URLSearchParams();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const { data } = await api.post<AuthResponse>('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return data;
  },

  register: async (userData: RegisterData): Promise<User> => {
    const { data } = await api.post<User>('/auth/register', userData);
    return data;
  },
};

// User API
export const userAPI = {
  getMe: async (): Promise<User> => {
    const { data } = await api.get<User>('/users/me');
    return data;
  },

  updateMe: async (updates: Partial<User>): Promise<User> => {
    const { data } = await api.put<User>('/users/me', updates);
    return data;
  },
};

// Restaurant API
export const restaurantAPI = {
  getAll: async (skip = 0, limit = 100): Promise<Restaurant[]> => {
    const { data } = await api.get<Restaurant[]>('/restaurants/', {
      params: { skip, limit },
    });
    return data;
  },

  getById: async (id: number): Promise<Restaurant> => {
    const { data } = await api.get<Restaurant>(`/restaurants/${id}`);
    return data;
  },

  filter: async (filters: {
    cuisine_type?: string;
    min_rating?: number;
    max_delivery_time?: number;
    max_delivery_fee?: number;
  }): Promise<Restaurant[]> => {
    const { data } = await api.post<Restaurant[]>('/restaurants/filter', filters);
    return data;
  },

  create: async (restaurant: Partial<Restaurant>): Promise<Restaurant> => {
    const { data } = await api.post<Restaurant>('/restaurants/', restaurant);
    return data;
  },

  update: async (id: number, updates: Partial<Restaurant>): Promise<Restaurant> => {
    const { data } = await api.put<Restaurant>(`/restaurants/${id}`, updates);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/restaurants/${id}`);
  },

  getMyRestaurants: async (): Promise<Restaurant[]> => {
    const { data} = await api.get<Restaurant[]>('/restaurants/my');
    return data;
  },
};

// Dish API
export const dishAPI = {
  getByRestaurant: async (restaurantId: number, skip = 0, limit = 100): Promise<Dish[]> => {
    const { data } = await api.get<Dish[]>(`/dishes/restaurant/${restaurantId}`, {
      params: { skip, limit },
    });
    return data;
  },

  getById: async (id: number): Promise<Dish> => {
    const { data } = await api.get<Dish>(`/dishes/${id}`);
    return data;
  },

  create: async (dish: Partial<Dish>): Promise<Dish> => {
    const { data } = await api.post<Dish>('/dishes/', dish);
    return data;
  },

  update: async (id: number, updates: Partial<Dish>): Promise<Dish> => {
    const { data } = await api.put<Dish>(`/dishes/${id}`, updates);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/dishes/${id}`);
  },
};

// Order API
export const orderAPI = {
  create: async (
    order: {
      restaurant_id: number;
      payment_method: string;
      delivery_address: string;
      notes?: string;
      items: { dish_id: number; quantity: number }[];
    },
    deliveryType: DeliveryType = 'standard'
  ): Promise<Order> => {
    const { data } = await api.post<Order>('/orders/', order, {
      params: { delivery_type: deliveryType },
    });
    return data;
  },

  getMyOrders: async (skip = 0, limit = 100): Promise<Order[]> => {
    const { data } = await api.get<Order[]>('/orders/my', {
      params: { skip, limit },
    });
    return data;
  },

  getById: async (id: number): Promise<Order> => {
    const { data } = await api.get<Order>(`/orders/${id}`);
    return data;
  },

  updateStatus: async (
    id: number,
    updates: { status?: string; is_paid?: boolean }
  ): Promise<Order> => {
    const { data } = await api.put<Order>(`/orders/${id}/status`, updates);
    return data;
  },

  reorder: async (id: number, deliveryType: DeliveryType = 'standard'): Promise<Order> => {
    const { data } = await api.post<Order>(`/orders/${id}/reorder`, null, {
      params: { delivery_type: deliveryType },
    });
    return data;
  },
};

export default api;
