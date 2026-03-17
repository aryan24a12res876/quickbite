import React from 'react';
import { LogOut, User, ShoppingBag, Search, Menu as MenuIcon, X, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar: React.FC = () => {
  const { user, profile } = useAuth();
  const { totalItems } = useCart();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = () => {
    signOut(auth);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 glass shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-bold text-xl">
                Q
              </div>
              <span className="text-2xl font-bold tracking-tight text-brand">QuickBite</span>
            </Link>
            
            <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 rounded-full px-4 py-2 gap-2 w-96 transition-colors">
              <Search className="w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search for restaurant, cuisine or a dish" 
                className="bg-transparent border-none focus:ring-0 text-sm w-full text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {profile?.role === 'restaurant' && (
              <Link to="/restaurant/dashboard" className="text-slate-600 hover:text-brand font-medium">Dashboard</Link>
            )}
            {profile?.role === 'delivery' && (
              <Link to="/delivery/dashboard" className="text-slate-600 hover:text-brand font-medium">Rider Panel</Link>
            )}
            {profile?.role === 'admin' && (
              <Link to="/admin" className="text-slate-600 hover:text-brand font-medium">Admin</Link>
            )}
            
            <Link to="/cart" className="relative p-2 text-slate-600 hover:text-brand transition-all duration-300 group">
              <ShoppingBag className="w-6 h-6 group-hover:scale-110 transition-transform" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-brand/30 ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-4">
                <Link to="/orders" className="text-slate-600 hover:text-brand font-medium">Orders</Link>
                <div className="group relative">
                  <button className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition-colors">
                    <img 
                      src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                      alt="Profile" 
                      className="w-8 h-8 rounded-full border border-slate-200"
                    />
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-2 hidden group-hover:block">
                    <div className="px-4 py-2 border-bottom border-slate-50">
                      <p className="text-sm font-bold text-slate-900 truncate">{user.displayName}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="bg-brand hover:bg-brand-dark text-white px-6 py-2 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg active:scale-95"
              >
                Sign In
              </button>
            )}
          </div>

          <div className="md:hidden flex items-center gap-4">
            <Link to="/cart" className="relative p-2 text-slate-600">
              <ShoppingBag className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 bg-brand text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600">
              {isMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 p-4 space-y-4 shadow-xl">
          <div className="bg-slate-100 rounded-xl px-4 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search..." className="bg-transparent border-none focus:ring-0 text-sm w-full" />
          </div>
          <div className="flex flex-col gap-4">
            {user ? (
              <>
                <Link to="/orders" className="text-slate-600 font-medium">My Orders</Link>
                {profile?.role === 'restaurant' && <Link to="/restaurant/dashboard" className="text-slate-600 font-medium">Dashboard</Link>}
                <button onClick={handleLogout} className="text-red-600 font-medium flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </>
            ) : (
              <button onClick={handleLogin} className="bg-brand text-white py-3 rounded-xl font-bold">Sign In</button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
