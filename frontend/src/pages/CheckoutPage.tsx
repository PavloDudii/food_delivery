import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Wallet, DollarSign, TruckIcon, Clock, MapPin, ArrowLeft, Star, Crown, Percent, Award } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { orderAPI, restaurantAPI, loyaltyAPI } from '../services/api';
import type { DeliveryType, PaymentMethod, Restaurant, LoyaltyDiscountResponse } from '../types';

const CheckoutPage: React.FC = () => {
  const { items, getTotal, clearCart, restaurantId } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('standard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usePointsDiscount, setUsePointsDiscount] = useState(false);
  const [loyaltyData, setLoyaltyData] = useState<LoyaltyDiscountResponse | null>(null);

  useEffect(() => {
    const loadRestaurant = async () => {
      if (restaurantId) {
        try {
          const data = await restaurantAPI.getById(restaurantId);
          setRestaurant(data);
        } catch (err) {
          console.error('Failed to load restaurant:', err);
        }
      }
    };
    loadRestaurant();
  }, [restaurantId]);

  // Load loyalty discount data
  useEffect(() => {
    const loadLoyaltyData = async () => {
      if (restaurantId && user) {
        try {
          const foodSubtotal = getTotal();
          const data = await loyaltyAPI.calculateDiscounts(restaurantId, foodSubtotal, usePointsDiscount);
          setLoyaltyData(data);
        } catch (err) {
          console.error('Failed to load loyalty data:', err);
        }
      }
    };
    loadLoyaltyData();
  }, [restaurantId, user, usePointsDiscount, items]);

  // Calculate delivery fee based on restaurant's base fee and delivery type
  const baseDeliveryFee = restaurant?.delivery_fee || 0;
  const calculatedDeliveryFee =
    deliveryType === 'express' ? baseDeliveryFee * 1.5 :
    deliveryType === 'pickup' ? 0 :
    baseDeliveryFee;

  // Apply loyalty benefits
  const foodSubtotal = getTotal();
  const discountAmount = loyaltyData?.discount_amount || 0;
  const deliveryFee = loyaltyData?.free_delivery ? 0 : calculatedDeliveryFee;
  const subtotal = foodSubtotal - discountAmount;
  const total = subtotal + deliveryFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('You must be logged in to place an order');
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty');
      return;
    }

    if (!deliveryAddress.trim() && deliveryType !== 'pickup') {
      setError('Please enter a delivery address');
      return;
    }

    if (!restaurantId) {
      setError('No restaurant selected');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        restaurant_id: restaurantId,
        payment_method: paymentMethod,
        delivery_address: deliveryType === 'pickup' ? 'Pickup at restaurant' : deliveryAddress,
        use_loyalty_discount: usePointsDiscount,
        items: items.map((item) => ({
          dish_id: item.id,
          quantity: item.quantity,
        })),
      };

      await orderAPI.create(orderData, deliveryType);
      clearCart();
      navigate('/orders');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
          <p className="text-gray-600 mb-8">Add some items before checking out</p>
          <Link to="/restaurants" className="btn-primary inline-block">
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Cart</span>
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-dark-green mb-8">Checkout</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Checkout Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Delivery Type */}
                <div className="card">
                  <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <TruckIcon className="w-6 h-6 text-primary-600" />
                      Delivery Type
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setDeliveryType('standard')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          deliveryType === 'standard'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Clock className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                        <div className="font-semibold text-sm">Standard</div>
                        <div className="text-xs text-gray-600">30-45 min</div>
                        <div className="text-sm font-bold text-primary-600 mt-1">
                          {restaurant ? `$${baseDeliveryFee.toFixed(2)}` : 'Loading...'}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryType('express')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          deliveryType === 'express'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <TruckIcon className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                        <div className="font-semibold text-sm">Express</div>
                        <div className="text-xs text-gray-600">15-20 min</div>
                        <div className="text-sm font-bold text-primary-600 mt-1">
                          {restaurant ? `$${(baseDeliveryFee * 1.5).toFixed(2)}` : 'Loading...'}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryType('pickup')}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          deliveryType === 'pickup'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <MapPin className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                        <div className="font-semibold text-sm">Pickup</div>
                        <div className="text-xs text-gray-600">Ready in 15</div>
                        <div className="text-sm font-bold text-primary-600 mt-1">Free</div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Delivery Address */}
                {deliveryType !== 'pickup' && (
                  <div className="card">
                    <div className="p-6">
                      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <MapPin className="w-6 h-6 text-primary-600" />
                        Delivery Address
                      </h2>

                      <textarea
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Enter your full delivery address..."
                        rows={3}
                        className="input-field resize-none"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Payment Method */}
                <div className="card">
                  <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Wallet className="w-6 h-6 text-primary-600" />
                      Payment Method
                    </h2>

                    <div className="space-y-3">
                      <label
                        className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          paymentMethod === 'cash'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value="cash"
                          checked={paymentMethod === 'cash'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'cash')}
                          className="w-5 h-5 text-primary-600"
                        />
                        <DollarSign className="w-6 h-6 text-gray-600" />
                        <div>
                          <div className="font-semibold">Cash on Delivery</div>
                          <div className="text-sm text-gray-600">Pay with cash when you receive your order</div>
                        </div>
                      </label>

                      <label
                        className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          paymentMethod === 'card'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value="card"
                          checked={paymentMethod === 'card'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'card')}
                          className="w-5 h-5 text-primary-600"
                        />
                        <CreditCard className="w-6 h-6 text-gray-600" />
                        <div>
                          <div className="font-semibold">Credit/Debit Card</div>
                          <div className="text-sm text-gray-600">Pay securely with your card</div>
                        </div>
                      </label>

                      <label
                        className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          paymentMethod === 'online'
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value="online"
                          checked={paymentMethod === 'online'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'online')}
                          className="w-5 h-5 text-primary-600"
                        />
                        <Wallet className="w-6 h-6 text-gray-600" />
                        <div>
                          <div className="font-semibold">Online Payment</div>
                          <div className="text-sm text-gray-600">Pay online via secure gateway</div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="card sticky top-4">
                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

                    <div className="space-y-3 mb-6">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Loyalty Options */}
                    {loyaltyData && user && (
                      <div className="border-t border-gray-200 pt-4 mb-4">
                        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <Star className="w-5 h-5 text-yellow-500" />
                          Loyalty Rewards
                        </h3>

                        {/* Premium Status */}
                        {loyaltyData.free_delivery && (
                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-3">
                            <div className="flex items-center gap-2">
                              <Crown className="w-5 h-5 text-yellow-600" />
                              <span className="text-sm font-semibold text-yellow-800">
                                Premium Member - Free Delivery!
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Points Discount Option */}
                        {loyaltyData.can_use_points && (
                          <label className="flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all mb-3 hover:bg-primary-50">
                            <input
                              type="checkbox"
                              checked={usePointsDiscount}
                              onChange={(e) => setUsePointsDiscount(e.target.checked)}
                              className="w-5 h-5 text-primary-600 mt-0.5"
                            />
                            <div className="flex-1">
                              <div className="font-semibold text-gray-900 flex items-center gap-2">
                                <Percent className="w-4 h-4" />
                                Use 50 Points for 10% Off Food
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                You have {loyaltyData.points_available} points available
                              </div>
                            </div>
                          </label>
                        )}

                        {/* Restaurant Loyalty Discount */}
                        {loyaltyData.restaurant_discount > 0 && (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                            <div className="flex items-center gap-2">
                              <Award className="w-5 h-5 text-green-600" />
                              <span className="text-sm font-semibold text-green-800">
                                Restaurant Loyalty: 5% OFF
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                              You've ordered 10+ times from this restaurant!
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="border-t border-gray-200 pt-4 space-y-3 mb-6">
                      <div className="flex justify-between text-gray-600">
                        <span>Food Subtotal</span>
                        <span className="font-medium">${foodSubtotal.toFixed(2)}</span>
                      </div>

                      {discountAmount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discounts Applied</span>
                          <span className="font-medium">-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}

                      <div className="flex justify-between text-gray-600">
                        <span>Delivery Fee ({deliveryType})</span>
                        <span className="font-medium">
                          {deliveryFee === 0 ? (
                            <span className="text-green-600 font-bold">Free</span>
                          ) : (
                            `$${deliveryFee.toFixed(2)}`
                          )}
                        </span>
                      </div>

                      <div className="border-t border-gray-200 pt-3">
                        <div className="flex justify-between text-lg font-bold text-gray-900">
                          <span>Total</span>
                          <span className="text-primary-600">${total.toFixed(2)}</span>
                        </div>
                        {discountAmount > 0 && (
                          <div className="text-xs text-green-600 mt-1 text-right">
                            You saved ${discountAmount.toFixed(2)}!
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className={`w-full ${
                        loading
                          ? 'bg-gray-400 cursor-not-allowed'
                          : 'btn-primary'
                      }`}
                    >
                      {loading ? 'Placing Order...' : 'Place Order'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
