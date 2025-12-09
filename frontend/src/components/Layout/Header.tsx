import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

const Header: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { getItemCount } = useCart();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-dark-green text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-2xl font-bold">
            <UtensilsCrossed className="w-8 h-8 text-beige-300" />
            <span className="text-beige-100">FoodDash</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/restaurants"
              className="hover:text-beige-200 transition-colors font-medium"
            >
              Restaurants
            </Link>

            {isAuthenticated && user?.role === 'restaurant_owner' && (
              <>
                <Link
                  to="/my-restaurant"
                  className="hover:text-beige-200 transition-colors font-medium"
                >
                  My Restaurant
                </Link>
                <Link
                  to="/orders"
                  className="hover:text-beige-200 transition-colors font-medium"
                >
                  Orders
                </Link>
              </>
            )}

            {isAuthenticated && (
              <>
                {user?.role === 'customer' && (
                  <>
                    <Link
                      to="/orders"
                      className="hover:text-beige-200 transition-colors font-medium"
                    >
                      My Orders
                    </Link>

                    <Link to="/cart" className="relative">
                      <ShoppingCart className="w-6 h-6 hover:text-beige-200 transition-colors" />
                      {getItemCount() > 0 && (
                        <span className="absolute -top-2 -right-2 bg-primary-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold">
                          {getItemCount()}
                        </span>
                      )}
                    </Link>
                  </>
                )}

                <div className="flex items-center space-x-4">
                  <Link to="/profile" className="flex items-center space-x-2 hover:text-beige-200">
                    <User className="w-5 h-5" />
                    <span className="font-medium">{user?.username}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-1 hover:text-beige-200"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}

            {!isAuthenticated && (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="hover:text-beige-200 font-medium">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-500 hover:bg-primary-600 px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-primary-700">
            <nav className="flex flex-col space-y-3">
              <Link
                to="/restaurants"
                className="hover:text-beige-200 transition-colors font-medium py-2"
                onClick={() => setIsMenuOpen(false)}
              >
                Restaurants
              </Link>

              {isAuthenticated && user?.role === 'restaurant_owner' && (
                <Link
                  to="/my-restaurant"
                  className="hover:text-beige-200 transition-colors font-medium py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  My Restaurant
                </Link>
              )}

              {isAuthenticated && (
                <>
                  {user?.role === 'customer' && (
                    <>
                      <Link
                        to="/orders"
                        className="hover:text-beige-200 transition-colors font-medium py-2"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        My Orders
                      </Link>

                      <Link
                        to="/cart"
                        className="hover:text-beige-200 transition-colors font-medium py-2 flex items-center"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        Cart ({getItemCount()})
                      </Link>
                    </>
                  )}

                  <Link
                    to="/profile"
                    className="hover:text-beige-200 transition-colors font-medium py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Profile
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="text-left hover:text-beige-200 transition-colors font-medium py-2"
                  >
                    Logout
                  </button>
                </>
              )}

              {!isAuthenticated && (
                <>
                  <Link
                    to="/login"
                    className="hover:text-beige-200 font-medium py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-primary-500 hover:bg-primary-600 px-6 py-2 rounded-lg font-medium transition-colors inline-block text-center"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
