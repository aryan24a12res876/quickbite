import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Store, MapPin, Phone, Utensils, Clock, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const RestaurantRegistration: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    cuisine: '',
    address: '',
    phone: '',
    image: 'https://picsum.photos/seed/restaurant/800/600',
    deliveryTime: '30-40',
    rating: 4.5,
    reviews: 0,
    isOpen: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const restaurantData = {
        ...formData,
        cuisine: formData.cuisine.split(',').map(c => c.trim()),
        ownerId: user.uid,
        isApproved: false,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'restaurants'), restaurantData);
      
      // Update user role to restaurant
      await updateProfile({ role: 'restaurant' });
      
      setSuccess(true);
      setTimeout(() => navigate('/restaurant-dashboard'), 3000);
    } catch (error) {
      console.error('Error registering restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-slate-900 p-12 rounded-[3rem] shadow-2xl text-center max-w-md w-full"
        >
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">Registration Successful!</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            Your restaurant has been submitted for approval. Redirecting you to your dashboard...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand rounded-2xl mb-6 shadow-xl shadow-brand/20">
            <Store className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Partner with QuickBite</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">Join thousands of restaurants growing their business with us</p>
        </header>

        <motion.form 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 p-10 md:p-16 rounded-[3rem] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 space-y-10"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Restaurant Name</label>
              <div className="relative">
                <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="text"
                  placeholder="e.g. The Gourmet Kitchen"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 ring-brand transition-all dark:text-white font-bold"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Cuisines (comma separated)</label>
              <div className="relative">
                <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="text"
                  placeholder="e.g. Italian, Chinese, Indian"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 ring-brand transition-all dark:text-white font-bold"
                  value={formData.cuisine}
                  onChange={e => setFormData({ ...formData, cuisine: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4 md:col-span-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Address</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="text"
                  placeholder="Street, Area, City, Pincode"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 ring-brand transition-all dark:text-white font-bold"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Business Phone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 ring-brand transition-all dark:text-white font-bold"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Cover Image URL</label>
              <div className="relative">
                <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  required
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl py-4 pl-12 pr-6 outline-none focus:ring-2 ring-brand transition-all dark:text-white font-bold"
                  value={formData.image}
                  onChange={e => setFormData({ ...formData, image: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full bg-brand hover:bg-brand-dark text-white py-6 rounded-3xl font-black text-lg shadow-2xl shadow-brand/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest"
          >
            {loading ? 'Registering...' : 'Submit Registration'}
          </button>
        </motion.form>
      </div>
    </div>
  );
};
