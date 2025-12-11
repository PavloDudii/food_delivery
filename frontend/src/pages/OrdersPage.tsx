import React, { useState, useEffect } from 'react';
import { Clock, MapPin, DollarSign, Package, RefreshCw, CheckCircle, Navigation } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { orderAPI } from '../services/api';
import type { Order } from '../types';
import ConfirmModal from '../components/Modal/ConfirmModal';
import NotificationModal from '../components/Modal/NotificationModal';

const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [orderToComplete, setOrderToComplete] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ isOpen: boolean; title: string; message: string; type: 'success' | 'error' }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await orderAPI.getMyOrders();
      setOrders(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = async (orderId: number) => {
    try {
      await orderAPI.reorder(orderId);
      setNotification({
        isOpen: true,
        title: 'Items Added to Cart',
        message: 'Your items have been added to the cart. Go to cart to checkout.',
        type: 'success',
      });
    } catch (err: any) {
      setNotification({
        isOpen: true,
        title: 'Reorder Failed',
        message: err.response?.data?.detail || 'Failed to reorder',
        type: 'error',
      });
    }
  };

  const handleCompleteOrderClick = (orderId: number) => {
    setOrderToComplete(orderId);
    setShowConfirmModal(true);
  };

  const handleConfirmComplete = async () => {
    if (!orderToComplete) return;

    try {
      await orderAPI.completeOrder(orderToComplete);
      await loadOrders();
      setShowConfirmModal(false);
      setOrderToComplete(null);
      setNotification({
        isOpen: true,
        title: 'Order Completed',
        message: 'Thank you! Your order has been marked as completed.',
        type: 'success',
      });
    } catch (err: any) {
      setNotification({
        isOpen: true,
        title: 'Failed to Complete',
        message: err.response?.data?.detail || 'Failed to complete order',
        type: 'error',
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
      case 'preparing':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
      case 'delivering':
        return 'bg-purple-100 text-purple-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-50">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-dark-green mb-8">My Orders</h1>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="p-6">
                  <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Error Loading Orders</h1>
          <p className="text-gray-600 mb-8">{error}</p>
          <button onClick={loadOrders} className="btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center py-16 px-4">
          <Package className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">No Orders Yet</h1>
          <p className="text-gray-600 mb-8">Start ordering delicious food!</p>
          <a href="/restaurants" className="btn-primary inline-block">
            Browse Restaurants
          </a>
        </div>
      </div>
    );
  }

  // Separate active and completed orders
  const activeOrders = orders.filter(
    (order) => order.status !== 'completed' && order.status !== 'cancelled'
  );
  const completedOrders = orders.filter(
    (order) => order.status === 'completed' || order.status === 'cancelled'
  );

  const renderOrders = (orderList: Order[], emptyMessage: string) => {
    if (orderList.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-500">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {orderList.map((order) => (
              <div key={order.id} className="card">
                <div className="p-6">
                  {/* Order Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          Order #{order.id}
                        </h3>
                        <span className={`badge ${getStatusColor(order.status)}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                      {order.restaurant_name && (
                        <div className="text-sm font-medium text-primary-600 mb-1">
                          {order.restaurant_name}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(order.created_at)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary-600">
                        ${order.total.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="border-t border-gray-200 pt-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Items:</h4>
                    <div className="space-y-2">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            {item.quantity}x {item.dish_name || `Item #${item.dish_id}`} (${item.price.toFixed(2)} each)
                          </span>
                          <span className="font-medium">
                            ${item.subtotal.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery Info */}
                  <div className="border-t border-gray-200 pt-4 mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Delivery Address</div>
                          <div className="text-sm text-gray-900">
                            {order.delivery_address || 'Not specified'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <DollarSign className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs text-gray-500">Payment Method</div>
                          <div className="text-sm text-gray-900 capitalize">
                            {order.payment_method}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Cancellation Reason */}
                  {order.status === 'cancelled' && order.cancellation_reason && (
                    <div className="border-t border-gray-200 pt-4 mb-4">
                      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                        <p className="font-semibold text-red-800 mb-1">Order Cancelled</p>
                        <p className="text-sm text-red-700">{order.cancellation_reason}</p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex gap-3">
                      {/* Track Delivery button for active orders */}
                      {(order.status === 'preparing' || order.status === 'ready' || order.status === 'delivering' || order.status === 'delivered') && (
                        <button
                          onClick={() => navigate(`/track-delivery/${order.id}`)}
                          className="btn-primary text-sm flex items-center gap-2"
                        >
                          <Navigation className="w-4 h-4" />
                          Track Delivery
                        </button>
                      )}
                      {order.status === 'delivered' && (
                        <button
                          onClick={() => handleCompleteOrderClick(order.id)}
                          className="btn-secondary text-sm flex items-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Confirm Delivery
                        </button>
                      )}
                      {(order.status === 'delivered' || order.status === 'completed' || order.status === 'cancelled') && (
                        <button
                          onClick={() => handleReorder(order.id)}
                          className="btn-secondary text-sm"
                        >
                          Reorder
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      };

  return (
    <div className="min-h-screen bg-beige-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-dark-green">My Orders</h1>
            <button
              onClick={loadOrders}
              className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
            >
              <RefreshCw className="w-5 h-5" />
              Refresh
            </button>
          </div>

          {/* Active Orders Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Orders</h2>
            {renderOrders(
              activeOrders,
              'No active orders at the moment.'
            )}
          </div>

          {/* Completed Orders Section */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Order History</h2>
            {renderOrders(
              completedOrders,
              'No completed orders yet.'
            )}
          </div>
        </div>
      </div>

      {/* Confirm Delivery Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setOrderToComplete(null);
        }}
        onConfirm={handleConfirmComplete}
        title="Confirm Delivery"
        message="Have you received your order? This action will mark the order as completed."
        confirmText="Yes, I Received It"
        cancelText="Not Yet"
        type="success"
      />

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.isOpen}
        onClose={() => setNotification({ ...notification, isOpen: false })}
        title={notification.title}
        message={notification.message}
        type={notification.type}
      />
    </div>
  );
};

export default OrdersPage;
