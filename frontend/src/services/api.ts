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
  Review,
  ReviewCreate,
  ReviewUpdate,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`, {
      params: config.params,
      data: config.data,
    });
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.config.method?.toUpperCase()} ${response.config.url}`, {
      status: response.status,
      data: response.data,
    });
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error(`[API Error] ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
        status: error.response.status,
        data: error.response.data,
      });

      // Handle validation errors specifically
      if (error.response.status === 422 && error.response.data.errors) {
        const validationErrors = error.response.data.errors
          .map((err: any) => `${err.field}: ${err.message}`)
          .join(', ');
        console.error('[Validation Errors]', validationErrors);
      }

      // Handle auth errors
      if (error.response.status === 401) {
        // Don't redirect if this is a login attempt (login failures should be handled by the form)
        const isLoginRequest = error.config?.url?.includes('/auth/login');
        if (!isLoginRequest) {
          console.warn('[Auth Error] Unauthorized - redirecting to login');
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      }
    } else if (error.request) {
      // Request made but no response
      console.error('[API Error] No response received', {
        url: error.config?.url,
        method: error.config?.method,
      });
    } else {
      // Error setting up request
      console.error('[API Error] Request setup failed', error.message);
    }
    return Promise.reject(error);
  }
);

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
    updates: { status?: string; is_paid?: boolean; cancellation_reason?: string }
  ): Promise<Order> => {
    const { data } = await api.put<Order>(`/orders/${id}/status`, updates);
    return data;
  },

  getByRestaurant: async (restaurantId: number, skip = 0, limit = 100): Promise<Order[]> => {
    const { data } = await api.get<Order[]>(`/orders/restaurant/${restaurantId}`, {
      params: { skip, limit },
    });
    return data;
  },

  completeOrder: async (id: number): Promise<Order> => {
    const { data } = await api.put<Order>(`/orders/${id}/complete`);
    return data;
  },

  reorder: async (id: number, deliveryType: DeliveryType = 'standard'): Promise<Order> => {
    const { data } = await api.post<Order>(`/orders/${id}/reorder`, null, {
      params: { delivery_type: deliveryType },
    });
    return data;
  },
};

// Review API
export const reviewAPI = {
  create: async (review: ReviewCreate): Promise<Review> => {
    const { data } = await api.post<Review>('/reviews/', review);
    return data;
  },

  getByRestaurant: async (restaurantId: number, skip = 0, limit = 100): Promise<Review[]> => {
    const { data } = await api.get<Review[]>(`/reviews/restaurant/${restaurantId}`, {
      params: { skip, limit },
    });
    return data;
  },

  getMyReviews: async (skip = 0, limit = 100): Promise<Review[]> => {
    const { data } = await api.get<Review[]>('/reviews/my', {
      params: { skip, limit },
    });
    return data;
  },

  update: async (id: number, updates: ReviewUpdate): Promise<Review> => {
    const { data } = await api.put<Review>(`/reviews/${id}`, updates);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/reviews/${id}`);
  },
};

export default api;
