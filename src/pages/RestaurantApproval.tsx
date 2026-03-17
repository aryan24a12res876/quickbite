import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Restaurant } from '../types';
import { Check, X, Store, MapPin, Phone, Mail, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const RestaurantApproval: React.FC = () => {
  const [pendingRestaurants, setPendingRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'restaurants'), where('isApproved', '==', false));
    const unsub = onSnapshot(q, (snapshot) => {
      setPendingRestaurants(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Restaurant)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const approveRestaurant = async (id: string) => {
    await updateDoc(doc(db, 'restaurants', id), { isApproved: true });
  };

  const rejectRestaurant = async (id: string) => {
    // In a real app, we might delete or mark as rejected
    await updateDoc(doc(db, 'restaurants', id), { isRejected: true });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Restaurant Approvals</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{pendingRestaurants.length} restaurants waiting for approval</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <AnimatePresence>
          {pendingRestaurants.map((res) => (
            <motion.div
              key={res.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col md:flex-row gap-8 items-start md:items-center"
            >
              <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0">
                <img 
                  src={res.image} 
                  alt={res.name} 
                  className="w-full h-full object-cover rounded-3xl shadow-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
              
              <div className="flex-grow space-y-4">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{res.name}</h3>
                  <p className="text-brand font-bold">{res.cuisine.join(', ')}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{res.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span>{res.deliveryTime} mins delivery</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 w-full md:w-auto">
                <button
                  onClick={() => approveRestaurant(res.id)}
                  className="flex-grow md:flex-grow-0 bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-green-500/20 transition-all uppercase tracking-widest text-xs"
                >
                  <Check className="w-5 h-5" /> Approve
                </button>
                <button
                  onClick={() => rejectRestaurant(res.id)}
                  className="flex-grow md:flex-grow-0 bg-slate-100 dark:bg-slate-800 hover:bg-red-500 hover:text-white text-slate-600 dark:text-slate-400 px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all uppercase tracking-widest text-xs"
                >
                  <X className="w-5 h-5" /> Reject
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {pendingRestaurants.length === 0 && (
          <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <Store className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400 font-bold text-xl">No pending approvals</p>
            <p className="text-slate-400 dark:text-slate-500">All restaurants have been processed</p>
          </div>
        )}
      </div>
    </div>
  );
};
