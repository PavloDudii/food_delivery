import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-green text-beige-100 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <UtensilsCrossed className="w-8 h-8 text-beige-300" />
              <span className="text-2xl font-bold">FoodDash</span>
            </div>
            <p className="text-beige-300 text-sm">
              Delicious food delivered to your doorstep
            </p>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4 text-beige-200">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="text-beige-300 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-beige-300 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/careers" className="text-beige-300 hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4 text-beige-200">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/help" className="text-beige-300 hover:text-white transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-beige-300 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-beige-300 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Partner */}
          <div>
            <h3 className="font-semibold mb-4 text-beige-200">Partner</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/register?type=owner"
                  className="text-beige-300 hover:text-white transition-colors"
                >
                  Register Restaurant
                </Link>
              </li>
              <li>
                <Link
                  to="/owner/dashboard"
                  className="text-beige-300 hover:text-white transition-colors"
                >
                  Owner Dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-700 mt-8 pt-8 text-center text-sm text-beige-300">
          <p>&copy; {new Date().getFullYear()} FoodDash. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
