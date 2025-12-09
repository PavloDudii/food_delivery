import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { restaurantAPI } from '../services/api';

const OrdersRedirectPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const redirectToOrders = async () => {
      if (!user) {
        navigate('/login');
        return;
      }

      if (user.role === 'restaurant_owner') {
        try {
          // Get the restaurant owner's restaurant
          const restaurants = await restaurantAPI.getMyRestaurants();
          if (restaurants.length > 0) {
            navigate(`/my-restaurant/${restaurants[0].id}/orders`);
          } else {
            navigate('/my-restaurant');
          }
        } catch (error) {
          console.error('Failed to load restaurant:', error);
          navigate('/my-restaurant');
        }
      } else {
        // Customer - go to regular orders page
        navigate('/my-orders');
      }
    };

    redirectToOrders();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return null;
};

export default OrdersRedirectPage;
