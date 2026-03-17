import React, { useState } from 'react';
import { MapPin, Plus, Trash2, Home, Briefcase, Map as MapIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Address } from '../types';
import { motion, AnimatePresence } from 'motion/react';

export const AddressManager: React.FC = () => {
  const { profile, updateProfile } = useAuth();
  const [isAdding, setIsAdding] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: 'Home' as Address['label'], address: '' });

  const handleAdd = async () => {
    if (!newAddress.address.trim()) return;
    
    const addresses = profile?.addresses || [];
    const updatedAddresses: Address[] = [
      ...addresses,
      {
        id: Math.random().toString(36).substr(2, 9),
        label: newAddress.label,
        address: newAddress.address,
        isDefault: addresses.length === 0
      }
    ];

    await updateProfile({ addresses: updatedAddresses });
    setNewAddress({ label: 'Home', address: '' });
    setIsAdding(false);
  };

  const handleDelete = async (id: string) => {
    const updatedAddresses = profile?.addresses?.filter(a => a.id !== id) || [];
    await updateProfile({ addresses: updatedAddresses });
  };

  const getIcon = (label: string) => {
    switch (label) {
      case 'Home': return <Home className="w-4 h-4" />;
      case 'Work': return <Briefcase className="w-4 h-4" />;
      default: return <MapIcon className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">Saved Addresses</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 text-brand font-black text-xs uppercase tracking-widest hover:underline"
        >
          <Plus className="w-4 h-4" /> Add New
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {profile?.addresses?.map((addr) => (
          <div 
            key={addr.id}
            className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2 text-brand">
                {getIcon(addr.label)}
                <span className="text-xs font-black uppercase tracking-widest">{addr.label}</span>
              </div>
              <button 
                onClick={() => handleDelete(addr.id)}
                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{addr.address}</p>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[2rem] p-8 w-full max-w-md shadow-2xl border border-slate-100 dark:border-slate-800"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">Add Address</h2>
                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Label</label>
                  <div className="flex gap-2">
                    {(['Home', 'Work', 'Other'] as const).map((l) => (
                      <button
                        key={l}
                        onClick={() => setNewAddress({ ...newAddress, label: l })}
                        className={`flex-grow py-3 rounded-xl font-bold text-sm transition-all border ${
                          newAddress.label === l 
                          ? 'bg-brand text-white border-brand shadow-lg shadow-brand/20' 
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-transparent hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Full Address</label>
                  <textarea 
                    value={newAddress.address}
                    onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                    placeholder="Flat No, Building, Street..."
                    className="w-full h-32 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-brand/20 focus:bg-white dark:focus:bg-slate-900 rounded-2xl p-4 transition-all text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none outline-none"
                  />
                </div>

                <button 
                  onClick={handleAdd}
                  className="w-full bg-brand hover:bg-brand-dark text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-brand/20 transition-all active:scale-95"
                >
                  Save Address
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
