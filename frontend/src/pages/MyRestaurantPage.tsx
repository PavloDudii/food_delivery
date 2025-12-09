import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Store, Plus, Edit, ToggleLeft, ToggleRight, Star, Clock, TruckIcon } from 'lucide-react';
import { restaurantAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Restaurant } from '../types';

const MyRestaurantPage: React.FC = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cuisine_type: '',
    address: '',
    phone: '',
    delivery_fee: 2.99,
    min_order_amount: 10.0,
    average_delivery_time: 30,
  });

  useEffect(() => {
    loadRestaurant();
  }, []);

  const loadRestaurant = async () => {
    setLoading(true);
    setError('');
    try {
      const restaurants = await restaurantAPI.getMyRestaurants();
      if (restaurants.length > 0) {
        const myRestaurant = restaurants[0];
        setRestaurant(myRestaurant);
        setFormData({
          name: myRestaurant.name,
          description: myRestaurant.description || '',
          cuisine_type: myRestaurant.cuisine_type,
          address: myRestaurant.address || '',
          phone: myRestaurant.phone || '',
          delivery_fee: myRestaurant.delivery_fee,
          min_order_amount: myRestaurant.min_order_amount,
          average_delivery_time: myRestaurant.average_delivery_time,
        });
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load restaurant');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (restaurant) {
        await restaurantAPI.update(restaurant.id, formData);
        alert('Restaurant updated successfully!');
      } else {
        await restaurantAPI.create(formData);
        alert('Restaurant created successfully!');
      }
      setShowForm(false);
      loadRestaurant();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save restaurant');
    }
  };

  const toggleAcceptingOrders = async () => {
    if (!restaurant) return;

    try {
      await restaurantAPI.update(restaurant.id, {
        is_accepting_orders: !restaurant.is_accepting_orders,
      });
      loadRestaurant();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update status');
    }
  };

  if (user?.role !== 'restaurant_owner') {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You must be a restaurant owner to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-8" />
            <div className="card">
              <div className="p-6">
                <div className="h-6 bg-gray-200 rounded mb-4" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant && !showForm) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <Store className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">No Restaurant Found</h1>
          <p className="text-gray-600 mb-8">Create your restaurant to get started!</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus className="w-5 h-5 inline mr-2" />
            Create Restaurant
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-dark-green mb-8">My Restaurant</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {!showForm && restaurant ? (
            <>
              {/* Restaurant Info Card */}
              <div className="card mb-6">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Store className="w-8 h-8 text-primary-600" />
                      <h2 className="text-2xl font-bold text-gray-900">{restaurant.name}</h2>
                      {restaurant.is_accepting_orders ? (
                        <span className="badge bg-green-100 text-green-800">Open</span>
                      ) : (
                        <span className="badge bg-red-100 text-red-800">Closed</span>
                      )}
                    </div>
                    <button
                      onClick={() => setShowForm(true)}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      <Edit className="w-5 h-5 inline mr-1" />
                      Edit
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-500">Description</div>
                      <div className="text-gray-900">{restaurant.description || 'No description'}</div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-gray-500">Cuisine Type</div>
                        <div className="text-gray-900">{restaurant.cuisine_type}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Phone</div>
                        <div className="text-gray-900">{restaurant.phone || 'Not set'}</div>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-500">Address</div>
                      <div className="text-gray-900">{restaurant.address || 'Not set'}</div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        <div>
                          <div className="text-sm text-gray-500">Rating</div>
                          <div className="font-semibold">{restaurant.rating.toFixed(1)} ({restaurant.review_count} reviews)</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-500">Delivery Time</div>
                          <div className="font-semibold">{restaurant.average_delivery_time} min</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TruckIcon className="w-5 h-5 text-gray-400" />
                        <div>
                          <div className="text-sm text-gray-500">Delivery Fee</div>
                          <div className="font-semibold">${restaurant.delivery_fee.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="grid md:grid-cols-2 gap-4">
                <button
                  onClick={toggleAcceptingOrders}
                  className={`flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-medium transition-colors ${
                    restaurant.is_accepting_orders
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-green-50 text-green-600 hover:bg-green-100'
                  }`}
                >
                  {restaurant.is_accepting_orders ? (
                    <>
                      <ToggleRight className="w-6 h-6" />
                      Stop Accepting Orders
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="w-6 h-6" />
                      Start Accepting Orders
                    </>
                  )}
                </button>

                <Link
                  to="/my-restaurant/menu"
                  className="flex items-center justify-center gap-2 px-6 py-4 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                >
                  <Plus className="w-6 h-6" />
                  Manage Menu
                </Link>
              </div>
            </>
          ) : (
            /* Restaurant Form */
            <div className="card">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {restaurant ? 'Edit Restaurant' : 'Create Restaurant'}
                </h2>

                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Restaurant Name *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="input-field"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        rows={3}
                        className="input-field resize-none"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cuisine Type *
                        </label>
                        <select
                          value={formData.cuisine_type}
                          onChange={(e) => setFormData({ ...formData, cuisine_type: e.target.value })}
                          className="input-field"
                          required
                        >
                          <option value="">Select cuisine</option>
                          <option value="Italian">Italian</option>
                          <option value="Japanese">Japanese</option>
                          <option value="Ukrainian">Ukrainian</option>
                          <option value="American">American</option>
                          <option value="Chinese">Chinese</option>
                          <option value="Mexican">Mexican</option>
                          <option value="Indian">Indian</option>
                          <option value="Thai">Thai</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="input-field"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Address
                      </label>
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        rows={2}
                        className="input-field resize-none"
                      />
                    </div>

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Delivery Fee ($)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.delivery_fee}
                          onChange={(e) => setFormData({ ...formData, delivery_fee: parseFloat(e.target.value) })}
                          className="input-field"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Min Order ($)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.min_order_amount}
                          onChange={(e) => setFormData({ ...formData, min_order_amount: parseFloat(e.target.value) })}
                          className="input-field"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Delivery Time (min)
                        </label>
                        <input
                          type="number"
                          value={formData.average_delivery_time}
                          onChange={(e) => setFormData({ ...formData, average_delivery_time: parseInt(e.target.value) })}
                          className="input-field"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button type="submit" className="btn-primary">
                      {restaurant ? 'Update Restaurant' : 'Create Restaurant'}
                    </button>
                    {restaurant && (
                      <button
                        type="button"
                        onClick={() => setShowForm(false)}
                        className="btn-outline"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyRestaurantPage;
