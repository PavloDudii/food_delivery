import React, { useEffect, useState } from 'react';
import { Star, Crown, Award } from 'lucide-react';
import { loyaltyAPI } from '../../services/api';
import { LoyaltyStats } from '../../types';
import NotificationModal from '../Modal/NotificationModal';

const LoyaltyCard: React.FC = () => {
  const [stats, setStats] = useState<LoyaltyStats | null>(null);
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
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await loyaltyAPI.getStats();
      setStats(data);
    } catch (error: any) {
      console.error('Failed to load loyalty stats:', error);
      setNotification({
        isOpen: true,
        title: 'Failed to Load Loyalty Stats',
        message: error.response?.data?.detail || 'Unable to load loyalty information. Please try again later.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchasePremiumCard = async () => {
    try {
      const response = await loyaltyAPI.purchasePremiumCard();
      setNotification({
        isOpen: true,
        title: 'Premium Card Purchased!',
        message: response.message,
        type: 'success',
      });
      await loadStats();
    } catch (error: any) {
      setNotification({
        isOpen: true,
        title: 'Purchase Failed',
        message: error.response?.data?.detail || 'Failed to purchase premium card',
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

  if (!stats) {
    return (
      <div className="card bg-beige-50">
        <div className="p-6 text-center">
          <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Loyalty Program Unavailable</h3>
          <p className="text-sm text-gray-600">
            Loyalty information could not be loaded. Please refresh the page or try again later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card bg-gradient-to-r from-primary-50 to-beige-50 border-2 border-primary-200">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-primary-600" />
              <h2 className="text-2xl font-bold text-dark-green">Loyalty Program</h2>
            </div>
            {stats.is_premium && (
              <div className="flex items-center gap-2 px-4 py-2 bg-yellow-100 border-2 border-yellow-400 rounded-full">
                <Crown className="w-5 h-5 text-yellow-600" />
                <span className="font-bold text-yellow-800">Premium Member</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Your Points</span>
                <Star className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="text-3xl font-bold text-primary-600">{stats.loyalty_points}</div>
              <p className="text-xs text-gray-500 mt-1">
                Earn 1 point per $1 spent on food
              </p>
            </div>

            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Premium Status</span>
                <Crown className={`w-5 h-5 ${stats.is_premium ? 'text-yellow-500' : 'text-gray-300'}`} />
              </div>
              {stats.is_premium ? (
                <>
                  <div className="text-2xl font-bold text-green-600">Active</div>
                  <p className="text-xs text-gray-500 mt-1">
                    Free delivery on all orders
                  </p>
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-gray-400">Inactive</div>
                  <p className="text-xs text-gray-500 mt-1">
                    {stats.premium_card_cost} points needed
                  </p>
                </>
              )}
            </div>
          </div>

          {!stats.is_premium && (
            <div className="bg-white rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-900">Progress to Premium Card</span>
                <span className="text-sm font-medium text-primary-600">
                  {stats.loyalty_points} / {stats.premium_card_cost}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-yellow-400 to-yellow-600 h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min((stats.loyalty_points / stats.premium_card_cost) * 100, 100)}%`
                  }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {stats.can_buy_premium
                  ? '🎉 You can purchase the Premium Card now!'
                  : `${stats.premium_card_cost - stats.loyalty_points} more points needed`}
              </p>
            </div>
          )}

          {!stats.is_premium && stats.can_buy_premium && (
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Crown className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">
                    Unlock Premium Membership
                  </h3>
                  <p className="text-sm text-gray-700 mb-3">
                    Get free delivery forever for just {stats.premium_card_cost} points!
                  </p>
                  <button
                    onClick={handlePurchasePremiumCard}
                    className="btn-primary text-sm"
                  >
                    Purchase Premium Card ({stats.premium_card_cost} points)
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-3">How to Use Your Points</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <span className="text-primary-600 font-bold">•</span>
                <span>
                  Use {stats.discount_cost} points for {stats.discount_percentage * 100}% discount on food during checkout
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary-600 font-bold">•</span>
                <span>
                  Order {stats.restaurant_loyalty_orders}+ times from same restaurant to get {stats.restaurant_loyalty_discount * 100}% permanent discount
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-primary-600 font-bold">•</span>
                <span>
                  Premium members enjoy free delivery on all orders
                </span>
              </div>
            </div>
          </div>

          {stats.restaurant_stats && stats.restaurant_stats.length > 0 && (
            <div className="mt-4 bg-white rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3">Restaurant Loyalty Status</h3>
              <div className="space-y-2">
                {stats.restaurant_stats.map((stat) => (
                  <div key={stat.restaurant_id} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Restaurant #{stat.restaurant_id}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-800 font-medium">
                        {stat.order_count} orders
                      </span>
                      {stat.has_discount && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-bold">
                          {stats.restaurant_loyalty_discount * 100}% OFF
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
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

export default LoyaltyCard;
