import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RestaurantsPage from './pages/RestaurantsPage';
import RestaurantDetailPage from './pages/RestaurantDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import OrdersRedirectPage from './pages/OrdersRedirectPage';
import ProfilePage from './pages/ProfilePage';
import MyRestaurantPage from './pages/MyRestaurantPage';
import MenuManagementPage from './pages/MenuManagementPage';
import RestaurantOrdersPage from './pages/RestaurantOrdersPage';
import DeliveryTrackingPage from './pages/DeliveryTrackingPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/restaurants" element={<RestaurantsPage />} />
                <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrdersRedirectPage />} />
                <Route path="/my-orders" element={<OrdersPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/my-restaurant" element={<MyRestaurantPage />} />
                <Route path="/my-restaurant/menu" element={<MenuManagementPage />} />
                <Route path="/my-restaurant/:restaurantId/orders" element={<RestaurantOrdersPage />} />
                <Route path="/track-delivery/:orderId" element={<DeliveryTrackingPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
