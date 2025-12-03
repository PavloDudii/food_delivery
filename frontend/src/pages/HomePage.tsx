import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Clock, Star, TruckIcon, CreditCard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-dark-green via-primary-700 to-primary-600 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Your favorite food,
              <span className="text-beige-200"> delivered fast</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-beige-100">
              Order from the best local restaurants with easy, on-demand delivery
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-full p-2 shadow-2xl max-w-2xl mx-auto">
              <div className="flex items-center">
                <Search className="w-6 h-6 text-gray-400 ml-4" />
                <input
                  type="text"
                  placeholder="Search for restaurants or cuisines..."
                  className="flex-1 px-4 py-3 text-gray-900 outline-none rounded-full"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      navigate('/restaurants');
                    }
                  }}
                />
                <button
                  onClick={() => navigate('/restaurants')}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-full font-semibold transition-colors"
                >
                  Search
                </button>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="mt-8 flex justify-center space-x-4">
                <Link
                  to="/register"
                  className="bg-beige-200 hover:bg-beige-300 text-dark-green font-bold px-8 py-4 rounded-lg transition-colors text-lg"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="border-2 border-white hover:bg-white hover:text-dark-green text-white font-bold px-8 py-4 rounded-lg transition-colors text-lg"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-dark-green">
            Why choose FoodDash?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-10 h-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-dark-green">Fast Delivery</h3>
              <p className="text-gray-600">
                Get your food delivered in 30 minutes or less
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="w-10 h-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-dark-green">Top Restaurants</h3>
              <p className="text-gray-600">
                Choose from hundreds of highly-rated restaurants
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <TruckIcon className="w-10 h-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-dark-green">Track Orders</h3>
              <p className="text-gray-600">
                Real-time tracking of your delivery
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-10 h-10 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-dark-green">Easy Payment</h3>
              <p className="text-gray-600">
                Multiple payment options for your convenience
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-beige-100">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-3xl p-12 text-center text-white">
            <h2 className="text-4xl font-bold mb-4">
              Ready to order from your favorite restaurant?
            </h2>
            <p className="text-xl mb-8 text-beige-100">
              Browse hundreds of restaurants and get your food delivered
            </p>
            <Link
              to="/restaurants"
              className="bg-beige-200 hover:bg-beige-300 text-dark-green font-bold px-12 py-4 rounded-lg transition-colors text-lg inline-block"
            >
              Explore Restaurants
            </Link>
          </div>
        </div>
      </section>

      {/* Cuisines Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-dark-green">
            Popular Cuisines
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Italian', emoji: '🍕', color: 'bg-red-100' },
              { name: 'Japanese', emoji: '🍱', color: 'bg-pink-100' },
              { name: 'Ukrainian', emoji: '🥟', color: 'bg-yellow-100' },
              { name: 'American', emoji: '🍔', color: 'bg-orange-100' },
              { name: 'Chinese', emoji: '🥡', color: 'bg-red-100' },
              { name: 'Mexican', emoji: '🌮', color: 'bg-green-100' },
              { name: 'Indian', emoji: '🍛', color: 'bg-amber-100' },
              { name: 'Thai', emoji: '🍜', color: 'bg-lime-100' },
            ].map((cuisine) => (
              <Link
                key={cuisine.name}
                to={`/restaurants?cuisine=${cuisine.name.toLowerCase()}`}
                className={`${cuisine.color} rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-200 hover:-translate-y-1`}
              >
                <div className="text-5xl mb-3">{cuisine.emoji}</div>
                <div className="font-semibold text-dark-green">{cuisine.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
