import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, TruckIcon, ArrowLeft, Plus, Heart } from 'lucide-react';
import { restaurantAPI, dishAPI, favoritesAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import type { Restaurant, Dish } from '../types';
import ReviewForm from '../components/Reviews/ReviewForm';
import ReviewList from '../components/Reviews/ReviewList';

const RestaurantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const { addItem } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      loadData();
      checkFavoriteStatus();
    }
  }, [id, user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [restaurantData, dishesData] = await Promise.all([
        restaurantAPI.getById(Number(id)),
        dishAPI.getByRestaurant(Number(id)),
      ]);
      setRestaurant(restaurantData);
      setDishes(dishesData);
    } catch (error) {
      console.error('Error loading restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    if (!user || !id) return;
    try {
      const { is_favorite } = await favoritesAPI.checkFavorite(Number(id));
      setIsFavorite(is_favorite);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!id) return;
    try {
      if (isFavorite) {
        await favoritesAPI.removeFavorite(Number(id));
        setIsFavorite(false);
      } else {
        await favoritesAPI.addFavorite(Number(id));
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const groupedDishes = dishes.reduce((acc, dish) => {
    if (!acc[dish.category]) {
      acc[dish.category] = [];
    }
    acc[dish.category].push(dish);
    return acc;
  }, {} as Record<string, Dish[]>);

  const handleAddToCart = (dish: Dish) => {
    addItem(dish, 1);
  };

  const formatCategory = (category: string) => {
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4" />
            <div className="h-64 bg-gray-200 rounded mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card">
                  <div className="h-48 bg-gray-200" />
                  <div className="p-4">
                    <div className="h-6 bg-gray-200 rounded mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Restaurant not found</h1>
          <Link to="/restaurants" className="text-primary-600 hover:text-primary-700">
            Back to restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50">
      {/* Back Button */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            to="/restaurants"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Restaurants</span>
          </Link>
        </div>
      </div>

      {/* Restaurant Header */}
      <div className="bg-gradient-to-br from-primary-400 to-primary-600 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-center mb-6">
            <div className="text-8xl">🍽️</div>
          </div>

          <div className="flex items-center justify-center gap-4 mb-4">
            <h1 className="text-4xl md:text-5xl font-bold text-center">
              {restaurant.name}
            </h1>
            {user && user.role === 'customer' && (
              <button
                onClick={toggleFavorite}
                className={`p-3 rounded-full transition-all ${
                  isFavorite
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
                title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {restaurant.description && (
            <p className="text-center text-beige-100 text-lg mb-6 max-w-2xl mx-auto">
              {restaurant.description}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-6 text-beige-100">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-300 fill-yellow-300" />
              {restaurant.review_count > 0 ? (
                <>
                  <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
                  <span>({restaurant.review_count} reviews)</span>
                </>
              ) : (
                <span>No ratings yet</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span>{restaurant.average_delivery_time} min</span>
            </div>

            <div className="flex items-center gap-2">
              <TruckIcon className="w-5 h-5" />
              <span>${restaurant.delivery_fee.toFixed(2)} delivery</span>
            </div>
          </div>

          {restaurant.min_order_amount > 0 && (
            <div className="text-center mt-4 text-beige-200">
              Minimum order: ${restaurant.min_order_amount.toFixed(2)}
            </div>
          )}

          <div className="flex justify-center gap-2 mt-4">
            <span className="badge bg-beige-200 text-dark-green">
              {restaurant.cuisine_type}
            </span>
            {!restaurant.is_accepting_orders && (
              <span className="badge bg-red-500 text-white">Closed</span>
            )}
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="container mx-auto px-4 py-8">
        {!restaurant.is_accepting_orders && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-yellow-800 font-medium">
              This restaurant is currently closed and not accepting orders.
            </p>
          </div>
        )}

        {dishes.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-gray-600">No menu items available</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(groupedDishes).map(([category, categoryDishes]) => (
              <div key={category}>
                <h2 className="text-3xl font-bold text-dark-green mb-6">{formatCategory(category)}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {categoryDishes.map((dish) => (
                    <div key={dish.id} className="card">
                      {/* Dish Image */}
                      <div className="h-48 bg-gradient-to-br from-beige-200 to-beige-300 flex items-center justify-center">
                        {dish.image_url ? (
                          <img
                            src={dish.image_url}
                            alt={dish.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-6xl">🍽️</div>
                        )}
                      </div>

                      {/* Dish Info */}
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-xl font-bold text-gray-900">{dish.name}</h3>
                          {!dish.is_available && (
                            <span className="badge bg-gray-200 text-gray-600 text-xs">
                              Unavailable
                            </span>
                          )}
                        </div>

                        {dish.description && (
                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                            {dish.description}
                          </p>
                        )}

                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-primary-600">
                            ${dish.price.toFixed(2)}
                          </span>

                          <button
                            onClick={() => handleAddToCart(dish)}
                            disabled={!dish.is_available || !restaurant.is_accepting_orders}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                              dish.is_available && restaurant.is_accepting_orders
                                ? 'bg-primary-600 hover:bg-primary-700 text-white'
                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Plus className="w-5 h-5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reviews Section */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-dark-green mb-8">Customer Reviews</h2>

          {user ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Review Form */}
              <div className="lg:col-span-1">
                <ReviewForm
                  restaurantId={Number(id)}
                  onReviewSubmitted={loadData}
                />
              </div>

              {/* Review List */}
              <div className="lg:col-span-2">
                <ReviewList
                  restaurantId={Number(id)}
                  onReviewChange={loadData}
                />
              </div>
            </div>
          ) : (
            <div>
              <ReviewList
                restaurantId={Number(id)}
                onReviewChange={loadData}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetailPage;
