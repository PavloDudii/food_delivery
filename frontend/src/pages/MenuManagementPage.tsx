import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, ArrowLeft, UtensilsCrossed } from 'lucide-react';
import { restaurantAPI, dishAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import type { Restaurant, Dish } from '../types';

const MenuManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: '',
    is_available: true,
    image_url: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const restaurants = await restaurantAPI.getMyRestaurants();
      if (restaurants.length > 0) {
        const myRestaurant = restaurants[0];
        setRestaurant(myRestaurant);
        const menuItems = await dishAPI.getByRestaurant(myRestaurant.id);
        setDishes(menuItems);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurant) return;

    setError('');

    try {
      if (editingDish) {
        await dishAPI.update(editingDish.id, formData);
        alert('Dish updated successfully!');
      } else {
        await dishAPI.create({ ...formData, restaurant_id: restaurant.id });
        alert('Dish created successfully!');
      }
      setShowForm(false);
      setEditingDish(null);
      resetForm();
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save dish');
    }
  };

  const handleEdit = (dish: Dish) => {
    setEditingDish(dish);
    setFormData({
      name: dish.name,
      description: dish.description || '',
      price: dish.price,
      category: dish.category,
      is_available: dish.is_available,
      image_url: dish.image_url || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (dishId: number) => {
    if (!confirm('Are you sure you want to delete this dish?')) return;

    try {
      await dishAPI.delete(dishId);
      alert('Dish deleted successfully!');
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to delete dish');
    }
  };

  const toggleAvailability = async (dish: Dish) => {
    try {
      await dishAPI.update(dish.id, { is_available: !dish.is_available });
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update availability');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: 0,
      category: '',
      is_available: true,
      image_url: '',
    });
  };

  const groupedDishes = dishes.reduce((acc, dish) => {
    if (!acc[dish.category]) {
      acc[dish.category] = [];
    }
    acc[dish.category].push(dish);
    return acc;
  }, {} as Record<string, Dish[]>);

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
        <div className="text-center py-16 px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">No Restaurant Found</h1>
          <p className="text-gray-600 mb-8">Create a restaurant first to manage menu.</p>
          <Link to="/my-restaurant" className="btn-primary">
            Go to My Restaurant
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            to="/my-restaurant"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Restaurant</span>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-dark-green">Menu Management</h1>
            {!showForm && (
              <button
                onClick={() => {
                  setEditingDish(null);
                  resetForm();
                  setShowForm(true);
                }}
                className="btn-primary"
              >
                <Plus className="w-5 h-5 inline mr-2" />
                Add Dish
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {showForm ? (
            /* Dish Form */
            <div className="card mb-8">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {editingDish ? 'Edit Dish' : 'Add New Dish'}
                </h2>

                <form onSubmit={handleSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Dish Name *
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

                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Price ($) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                          className="input-field"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category *
                        </label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          className="input-field"
                          required
                        >
                          <option value="">Select category</option>
                          <option value="Appetizers">Appetizers</option>
                          <option value="Main Course">Main Course</option>
                          <option value="Desserts">Desserts</option>
                          <option value="Beverages">Beverages</option>
                          <option value="Salads">Salads</option>
                          <option value="Sides">Sides</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Available
                        </label>
                        <select
                          value={formData.is_available ? 'yes' : 'no'}
                          onChange={(e) => setFormData({ ...formData, is_available: e.target.value === 'yes' })}
                          className="input-field"
                        >
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Image URL
                      </label>
                      <input
                        type="url"
                        value={formData.image_url}
                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                        className="input-field"
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button type="submit" className="btn-primary">
                      {editingDish ? 'Update Dish' : 'Add Dish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingDish(null);
                        resetForm();
                      }}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : dishes.length === 0 ? (
            /* Empty State */
            <div className="text-center py-16">
              <UtensilsCrossed className="w-24 h-24 text-gray-300 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No Menu Items Yet</h2>
              <p className="text-gray-600 mb-8">Add your first dish to get started!</p>
            </div>
          ) : (
            /* Menu Display */
            <div className="space-y-12">
              {Object.entries(groupedDishes).map(([category, categoryDishes]) => (
                <div key={category}>
                  <h2 className="text-3xl font-bold text-dark-green mb-6">{category}</h2>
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

                          <div className="flex items-center justify-between mb-4">
                            <span className="text-2xl font-bold text-primary-600">
                              ${dish.price.toFixed(2)}
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEdit(dish)}
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary-50 text-primary-600 hover:bg-primary-100 rounded-lg text-sm font-medium transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => toggleAvailability(dish)}
                              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                dish.is_available
                                  ? 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100'
                                  : 'bg-green-50 text-green-600 hover:bg-green-100'
                              }`}
                            >
                              {dish.is_available ? 'Disable' : 'Enable'}
                            </button>
                            <button
                              onClick={() => handleDelete(dish.id)}
                              className="px-3 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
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
        </div>
      </div>
    </div>
  );
};

export default MenuManagementPage;
