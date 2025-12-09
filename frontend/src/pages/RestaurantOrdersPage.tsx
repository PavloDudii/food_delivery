import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Clock, Package, Truck, CheckCircle, XCircle } from 'lucide-react';
import { orderAPI, restaurantAPI } from '../services/api';
import type { Order, Restaurant } from '../types';
import NotificationModal from '../components/Modal/NotificationModal';

const RestaurantOrdersPage: React.FC = () => {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<number | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [notification, setNotification] = useState<{ isOpen: boolean; title: string; message: string; type: 'success' | 'error' | 'warning' }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
  });

  useEffect(() => {
    if (restaurantId) {
      loadData();
    }
  }, [restaurantId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [restaurantData, ordersData] = await Promise.all([
        restaurantAPI.getById(Number(restaurantId)),
        orderAPI.getByRestaurant(Number(restaurantId)),
      ]);
      setRestaurant(restaurantData);
      setOrders(ordersData);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await orderAPI.updateStatus(orderId, { status: newStatus });
      await loadData();
      setNotification({
        isOpen: true,
        title: 'Status Updated',
        message: 'Order status has been updated successfully.',
        type: 'success',
      });
    } catch (err: any) {
      setNotification({
        isOpen: true,
        title: 'Update Failed',
        message: err.response?.data?.detail || 'Failed to update order status',
        type: 'error',
      });
    }
  };

  const handleCancelClick = (orderId: number) => {
    setOrderToCancel(orderId);
    setShowCancelModal(true);
    setCancellationReason('');
  };

  const handleCancelOrder = async () => {
    if (!orderToCancel) return;

    if (!cancellationReason.trim()) {
      setNotification({
        isOpen: true,
        title: 'Cancellation Reason Required',
        message: 'Please provide a reason for cancellation before proceeding.',
        type: 'warning',
      });
      return;
    }

    try {
      await orderAPI.updateStatus(orderToCancel, {
        status: 'cancelled',
        cancellation_reason: cancellationReason,
      });
      setShowCancelModal(false);
      setOrderToCancel(null);
      setCancellationReason('');
      await loadData();
      setNotification({
        isOpen: true,
        title: 'Order Cancelled',
        message: 'The order has been cancelled and the customer has been notified.',
        type: 'success',
      });
    } catch (err: any) {
      setNotification({
        isOpen: true,
        title: 'Cancellation Failed',
        message: err.response?.data?.detail || 'Failed to cancel order',
        type: 'error',
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      preparing: 'bg-purple-100 text-purple-800',
      ready: 'bg-green-100 text-green-800',
      delivering: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-teal-100 text-teal-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatStatus = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(order => order.status === filterStatus);

  const statusOptions = [
    { value: 'all', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'delivering', label: 'Delivering' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'completed', label: 'Completed' },
  ];

  const nextStatusMap: Record<string, string> = {
    pending: 'confirmed',
    confirmed: 'preparing',
    preparing: 'ready',
    ready: 'delivering',
    delivering: 'delivered',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading orders...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-600 mb-4">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50">
      <div className="bg-dark-green text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">{restaurant?.name} Orders</h1>
          <p className="text-beige-200">Manage your restaurant's orders</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilterStatus(option.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filterStatus === option.value
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {option.label}
              {option.value !== 'all' && (
                <span className="ml-2 text-sm">
                  ({orders.filter(o => o.status === option.value).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-xl text-gray-600">No orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="card p-6">
                {/* Order Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      Order #{order.id}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatDateTime(order.created_at)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {formatStatus(order.status)}
                  </span>
                </div>

                {/* Order Items */}
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Items:</h4>
                  <div className="space-y-1">
                    {order.items.map((item, index) => (
                      <div key={index} className="text-sm text-gray-700">
                        {item.quantity}x {item.dish_name || `Item #${item.dish_id}`} - ${item.subtotal.toFixed(2)}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <span className="font-semibold text-gray-700">Payment:</span>{' '}
                    <span className="text-gray-600">{order.payment_method}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Total:</span>{' '}
                    <span className="text-gray-900 font-bold">${order.total.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Delivery Address:</span>{' '}
                    <span className="text-gray-600">{order.delivery_address}</span>
                  </div>
                  {order.notes && (
                    <div>
                      <span className="font-semibold text-gray-700">Notes:</span>{' '}
                      <span className="text-gray-600">{order.notes}</span>
                    </div>
                  )}
                </div>

                {/* Status Actions */}
                {nextStatusMap[order.status] && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleStatusUpdate(order.id, nextStatusMap[order.status])}
                      className="btn-primary flex items-center gap-2"
                    >
                      {order.status === 'pending' && <><CheckCircle className="w-4 h-4" /> Confirm Order</>}
                      {order.status === 'confirmed' && <><Package className="w-4 h-4" /> Start Preparing</>}
                      {order.status === 'preparing' && <><CheckCircle className="w-4 h-4" /> Mark as Ready</>}
                      {order.status === 'ready' && <><Truck className="w-4 h-4" /> Out for Delivery</>}
                      {order.status === 'delivering' && <><CheckCircle className="w-4 h-4" /> Mark as Delivered</>}
                    </button>

                    {(order.status === 'pending' || order.status === 'confirmed') && (
                      <button
                        onClick={() => handleCancelClick(order.id)}
                        className="btn-secondary flex items-center gap-2 text-red-600 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" /> Cancel Order
                      </button>
                    )}
                  </div>
                )}

                {(order.status === 'delivered' || order.status === 'completed') && (
                  <div className="text-sm text-gray-600 italic">
                    {order.status === 'delivered' && 'Waiting for customer confirmation'}
                    {order.status === 'completed' && 'Order completed'}
                  </div>
                )}

                {order.status === 'cancelled' && order.cancellation_reason && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm font-semibold text-red-800 mb-1">Cancellation Reason:</p>
                    <p className="text-sm text-red-700">{order.cancellation_reason}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Order Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowCancelModal(false)} />

          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Cancel Order</h3>

              <p className="text-gray-600 mb-4">
                Please provide a reason for cancelling this order. The customer will see this message.
              </p>

              <textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                rows={4}
                maxLength={500}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 mb-2"
                placeholder="e.g., Out of ingredients, Unable to fulfill order at this time..."
              />
              <p className="text-sm text-gray-500 mb-6">{cancellationReason.length}/500 characters</p>

              <div className="flex gap-3">
                <button
                  onClick={handleCancelOrder}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Cancel Order
                </button>
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-lg font-medium transition-colors"
                >
                  Keep Order
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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

export default RestaurantOrdersPage;
