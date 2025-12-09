import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Clock, TruckIcon } from 'lucide-react';
import { restaurantAPI } from '../services/api';
import type { Restaurant } from '../types';

const RestaurantsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState(searchParams.get('cuisine') || '');
  const [maxDeliveryTime, setMaxDeliveryTime] = useState<number | ''>('');

  const cuisines = ['All', 'Italian', 'Japanese', 'Ukrainian', 'American', 'Chinese', 'Mexican', 'Indian', 'Thai'];
  const deliveryTimeOptions: Array<{ label: string; value: number | '' }> = [
    { label: 'Any time', value: '' },
    { label: 'Under 20 min', value: 20 },
    { label: 'Under 30 min', value: 30 },
    { label: 'Under 45 min', value: 45 },
    { label: 'Under 60 min', value: 60 },
  ];

  useEffect(() => {
    loadRestaurants();
  }, [selectedCuisine, maxDeliveryTime]);

  const loadRestaurants = async () => {
    setLoading(true);
    try {
      if (selectedCuisine || maxDeliveryTime) {
        const filters: any = {};
        if (selectedCuisine && selectedCuisine !== 'All') {
          filters.cuisine_type = selectedCuisine;
        }
        if (maxDeliveryTime) {
          filters.max_delivery_time = maxDeliveryTime;
        }
        const filtered = await restaurantAPI.filter(filters);
        setRestaurants(filtered);
      } else {
        const all = await restaurantAPI.getAll();
        setRestaurants(all);
      }
    } catch (error) {
      console.error('Error loading restaurants:', error);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter((restaurant) =>
    restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.cuisine_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-beige-50">
      <div className="bg-dark-green text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-6">Restaurants</h1>

          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search restaurants or cuisines..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mb-4">
            {cuisines.map((cuisine) => (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine === 'All' ? '' : cuisine)}
                className={`px-6 py-2 rounded-full font-medium transition-colors ${
                  (cuisine === 'All' && !selectedCuisine) || selectedCuisine === cuisine
                    ? 'bg-beige-200 text-dark-green'
                    : 'bg-primary-700 text-white hover:bg-primary-600'
                }`}
              >
                {cuisine}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            <span className="font-medium">Delivery time:</span>
            <div className="flex flex-wrap gap-2">
              {deliveryTimeOptions.map((option) => (
                <button
                  key={option.label}
                  onClick={() => setMaxDeliveryTime(option.value)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    maxDeliveryTime === option.value
                      ? 'bg-beige-200 text-dark-green'
                      : 'bg-primary-700 text-white hover:bg-primary-600'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-4">
                  <div className="h-6 bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-xl text-gray-600">No restaurants found</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCuisine('');
                setMaxDeliveryTime('');
              }}
              className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 text-gray-600">
              Found {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRestaurants.map((restaurant) => (
                <Link
                  key={restaurant.id}
                  to={`/restaurant/${restaurant.id}`}
                  className="card group"
                >
                  <div className="h-48 bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                    <div className="text-6xl">🍽️</div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                        {restaurant.name}
                      </h3>
                      {!restaurant.is_accepting_orders && (
                        <span className="badge bg-red-100 text-red-800 text-xs">Closed</span>
                      )}
                    </div>

                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {restaurant.description || 'Delicious food delivered to your door'}
                    </p>

                    <div className="mb-3">
                      <span className="badge badge-success text-xs">
                        {restaurant.cuisine_type}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        {restaurant.review_count > 0 ? (
                          <>
                            <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
                            <span>({restaurant.review_count})</span>
                          </>
                        ) : (
                          <span className="text-gray-500">No ratings yet</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{restaurant.average_delivery_time} min</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <TruckIcon className="w-4 h-4" />
                        <span>${restaurant.delivery_fee.toFixed(2)}</span>
                      </div>
                    </div>

                    {restaurant.min_order_amount > 0 && (
                      <div className="mt-2 text-xs text-gray-500">
                        Min. order: ${restaurant.min_order_amount.toFixed(2)}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RestaurantsPage;
