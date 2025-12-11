import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, Clock, DollarSign, Trash2 } from 'lucide-react';
import { favoritesAPI } from '../../services/api';
import type { Restaurant } from '../../types';
import NotificationModal from '../Modal/NotificationModal';

const FavoritesList: React.FC = () => {
  const [favorites, setFavorites] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const data = await favoritesAPI.getFavorites();
      setFavorites(data);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (restaurantId: number, restaurantName: string) => {
    try {
      await favoritesAPI.removeFavorite(restaurantId);
      setFavorites(favorites.filter(r => r.id !== restaurantId));
      setNotification({
        isOpen: true,
        title: 'Removed from Favorites',
        message: `${restaurantName} has been removed from your favorites.`,
        type: 'success',
      });
    } catch (error: any) {
      setNotification({
        isOpen: true,
        title: 'Failed to Remove',
        message: error.response?.data?.detail || 'Failed to remove from favorites',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <div className="card animate-pulse">
        <div className="p-6">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <Heart className="w-7 h-7 text-red-500" />
            <h2 className="text-2xl font-bold text-dark-green">Favorite Restaurants</h2>
          </div>

          {favorites.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No favorite restaurants yet</p>
              <Link to="/restaurants" className="btn-primary inline-block">
                Browse Restaurants
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {favorites.map((restaurant) => (
                <div
                  key={restaurant.id}
                  className="flex items-start gap-4 p-4 bg-beige-50 rounded-lg hover:bg-beige-100 transition-colors"
                >
                  <div className="flex-1">
                    <Link
                      to={`/restaurant/${restaurant.id}`}
                      className="text-lg font-bold text-gray-900 hover:text-primary-600 transition-colors"
                    >
                      {restaurant.name}
                    </Link>
                    <p className="text-sm text-gray-600 mt-1">{restaurant.cuisine_type}</p>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                      <div className="flex items-center gap-1 text-yellow-600">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="font-medium">
                          {restaurant.rating > 0 ? restaurant.rating.toFixed(1) : 'No ratings'}
                        </span>
                        {restaurant.review_count > 0 && (
                          <span className="text-gray-500">({restaurant.review_count})</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{restaurant.average_delivery_time} min</span>
                      </div>

                      <div className="flex items-center gap-1 text-gray-600">
                        <DollarSign className="w-4 h-4" />
                        <span>
                          {restaurant.delivery_fee === 0
                            ? 'Free delivery'
                            : `$${restaurant.delivery_fee.toFixed(2)} delivery`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveFavorite(restaurant.id, restaurant.name)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Remove from favorites"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <NotificationModal
        isOpen={notification.isOpen}
        onClose={() => setNotification({ ...notification, isOpen: false })}
        title={notification.title}
        message={notification.message}
        type={notification.type}
      />
    </>
  );
};

export default FavoritesList;
