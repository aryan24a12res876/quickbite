import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { RestaurantDetail } from './pages/RestaurantDetail';
import { Cart } from './pages/Cart';
import { Orders } from './pages/Orders';
import { RestaurantRegistration } from './pages/RestaurantRegistration';
import { RestaurantDashboard } from './pages/RestaurantDashboard';
import { DeliveryDashboard } from './pages/DeliveryDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SeedData } from './components/SeedData';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
      <AuthProvider>
        <CartProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <SeedData />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/restaurant/:id" element={<RestaurantDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/orders" element={<Orders />} />
                <Route path="/restaurant/dashboard" element={<RestaurantDashboard />} />
                <Route path="/restaurant/register" element={<RestaurantRegistration />} />
                <Route path="/delivery/dashboard" element={<DeliveryDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
              </Routes>
            </main>
            <footer className="bg-slate-900 text-slate-400 py-12 px-4">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                <div>
                  <h3 className="text-white font-bold text-xl mb-4">QuickBite</h3>
                  <p className="text-sm">Delivering happiness to your doorstep, one bite at a time.</p>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-4">Quick Links</h4>
                  <ul className="space-y-2 text-sm">
                    <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                    <li><Link to="/orders" className="hover:text-white transition-colors">My Orders</Link></li>
                    <li><Link to="/cart" className="hover:text-white transition-colors">Cart</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-4">For Restaurants</h4>
                  <ul className="space-y-2 text-sm">
                    <li><Link to="/restaurant/register" className="hover:text-white transition-colors">Partner with us</Link></li>
                    <li><Link to="/restaurant/dashboard" className="hover:text-white transition-colors">Restaurant Dashboard</Link></li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-4">Contact Us</h4>
                  <ul className="space-y-2 text-sm">
                    <li>Help & Support</li>
                    <li>Partner with us</li>
                    <li>Ride with us</li>
                  </ul>
                </div>
              </div>
              <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-800 text-center text-xs">
                © 2026 QuickBite. All rights reserved.
              </div>
            </footer>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}
