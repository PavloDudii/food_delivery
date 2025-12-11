import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import DeliveryTrackingMap from '../components/Delivery/DeliveryTrackingMap';
import { deliveryAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface DeliveryTrackingData {
  order_id: number;
  delivery_id: number;
  restaurant_name: string;
  restaurant_address: string;
  restaurant_latitude: number;
  restaurant_longitude: number;
  customer_address: string;
  customer_latitude: number | null;
  customer_longitude: number | null;
  courier_latitude: number | null;
  courier_longitude: number | null;
  current_location: string | null;
  order_status: string;
  estimated_delivery_time: string | null;
}

const DeliveryTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { user } = useAuth();
  const [trackingData, setTrackingData] = useState<DeliveryTrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [moving, setMoving] = useState(false);
  const [isRestaurantOwner, setIsRestaurantOwner] = useState(false);

  const loadTrackingData = async () => {
    if (!orderId) return;

    try {
      const data = await deliveryAPI.trackDelivery(Number(orderId));
      setTrackingData(data);
      setError('');

      // Check if current user is the restaurant owner
      if (user && user.role === 'restaurant_owner') {
        setIsRestaurantOwner(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load tracking information');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTrackingData();

    // Auto-refresh every 10 seconds for real-time tracking
    const interval = setInterval(() => {
      loadTrackingData();
    }, 10000);

    return () => clearInterval(interval);
  }, [orderId]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadTrackingData();
  };

  const handleMoveCourier = async (direction: 'forward' | 'backward') => {
    if (!orderId || moving) return;

    try {
      setMoving(true);
      await deliveryAPI.moveCourier(Number(orderId), direction);
      // Refresh tracking data to show new courier position
      await loadTrackingData();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to move courier');
    } finally {
      setMoving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4" />
            <div className="h-96 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Tracking Unavailable</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link to="/orders" className="btn-primary inline-block">
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  if (!trackingData) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Order Not Found</h1>
          <Link to="/orders" className="btn-primary inline-block">
            Back to Orders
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
          <div className="flex items-center justify-between">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Orders</span>
            </Link>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-dark-green mb-2">
            Delivery Tracking
          </h1>
          <p className="text-gray-600">
            Track your order in real-time as it makes its way to you
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="card">
              <DeliveryTrackingMap trackingData={trackingData} />
            </div>
          </div>

          {/* Details Sidebar */}
          <div className="space-y-6">
            {/* Order Info */}
            <div className="card">
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Order Details</h2>
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-gray-600">Order ID:</span>
                    <span className="ml-2 font-semibold text-gray-900">#{trackingData.order_id}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                      trackingData.order_status === 'delivered' ? 'bg-green-100 text-green-800' :
                      trackingData.order_status === 'in_transit' ? 'bg-blue-100 text-blue-800' :
                      trackingData.order_status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {trackingData.order_status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  {trackingData.estimated_delivery_time && (
                    <div>
                      <span className="text-gray-600">Estimated Delivery:</span>
                      <div className="ml-2 font-semibold text-primary-600">
                        {new Date(trackingData.estimated_delivery_time).toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Locations */}
            <div className="card">
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Locations</h2>
                <div className="space-y-4">
                  {/* Restaurant */}
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-red-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{trackingData.restaurant_name}</div>
                      <div className="text-sm text-gray-600">{trackingData.restaurant_address}</div>
                      <div className="text-xs text-gray-500 mt-1">Pickup Location</div>
                    </div>
                  </div>

                  {/* Courier */}
                  {trackingData.courier_latitude && trackingData.courier_longitude && (
                    <div className="flex gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-green-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">Courier</div>
                        {trackingData.current_location && (
                          <div className="text-sm text-gray-600">{trackingData.current_location}</div>
                        )}
                        <div className="text-xs text-gray-500 mt-1">On the way</div>
                      </div>
                    </div>
                  )}

                  {/* Customer */}
                  <div className="flex gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">Your Location</div>
                      <div className="text-sm text-gray-600">{trackingData.customer_address}</div>
                      <div className="text-xs text-gray-500 mt-1">Delivery Destination</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Restaurant Owner Controls */}
            {isRestaurantOwner && (
              <div className="card">
                <div className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Delivery Simulation</h2>
                  <p className="text-sm text-gray-600 mb-4">
                    Use these controls to simulate courier movement along the route
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleMoveCourier('backward')}
                      disabled={moving || trackingData.order_status === 'delivered'}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      <span>Move Back</span>
                    </button>
                    <button
                      onClick={() => handleMoveCourier('forward')}
                      disabled={moving || trackingData.order_status === 'delivered'}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span>Move Forward</span>
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                  {trackingData.order_status === 'delivered' && (
                    <p className="text-sm text-green-600 mt-3 text-center">
                      ✓ Delivery completed
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Auto-refresh Notice */}
            <div className="text-center text-sm text-gray-500">
              <p>🔄 Tracking updates automatically every 10 seconds</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryTrackingPage;
