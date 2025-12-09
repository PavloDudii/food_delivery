import React from 'react';
import { X, LogIn, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-8 transform transition-all">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Content */}
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-primary-100 mb-4">
              <LogIn className="h-8 w-8 text-primary-600" />
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Sign in Required
            </h3>

            <p className="text-gray-600 mb-8">
              Please sign in or create an account to add items to your cart and place orders.
            </p>

            <div className="space-y-3">
              <Link
                to="/login"
                onClick={onClose}
                className="w-full btn-primary flex items-center justify-center gap-2 py-3"
              >
                <LogIn className="w-5 h-5" />
                <span>Sign In</span>
              </Link>

              <Link
                to="/register"
                onClick={onClose}
                className="w-full btn-secondary flex items-center justify-center gap-2 py-3"
              >
                <UserPlus className="w-5 h-5" />
                <span>Create Account</span>
              </Link>

              <button
                onClick={onClose}
                className="w-full px-6 py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
