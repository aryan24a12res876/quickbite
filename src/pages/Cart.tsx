import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, CreditCard, MapPin, ChevronRight, Home as HomeIcon, Briefcase, Map as MapIcon } from 'lucide-react';
import { AddressManager } from '../components/AddressManager';
import { Address } from '../types';

export const Cart: React.FC = () => {
  const { items, updateQuantity, removeItem, totalAmount, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(profile?.addresses?.find(a => a.isDefault) || profile?.addresses?.[0] || null);

  const deliveryFee = 40;
  const taxes = totalAmount * 0.05;
  const platformFee = 5;
  const finalTotal = totalAmount + deliveryFee + taxes + platformFee;

  const handlePlaceOrder = async () => {
    if (!user) {
      alert('Please sign in to place an order');
      return;
    }
    if (!selectedAddress) {
      alert('Please select a delivery address');
      return;
    }

    setIsPlacingOrder(true);
    try {
      const restaurantDoc = await getDoc(doc(db, 'restaurants', items[0].restaurantId));
      const restaurantData = restaurantDoc.data();

      const orderData = {
        customerId: user.uid,
        customerName: user.displayName,
        restaurantId: items[0].restaurantId,
        restaurantName: restaurantData?.name || 'Restaurant',
        restaurantOwnerId: restaurantData?.ownerId || 'system',
        items: items.map(i => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
          category: i.category,
          isVeg: i.isVeg
        })),
        subtotal: totalAmount,
        deliveryFee,
        taxes,
        platformFee,
        totalAmount: finalTotal,
        status: 'pending',
        paymentStatus: 'paid',
        deliveryAddress: selectedAddress.address,
        addressLabel: selectedAddress.label,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await addDoc(collection(db, 'orders'), orderData);
      clearCart();
      navigate('/orders');
    } catch (error) {
      console.error('Order error:', error);
      alert('Failed to place order');
    }
    setIsPlacingOrder(false);
  };

  const getAddressIcon = (label: string) => {
    switch (label) {
      case 'Home': return <HomeIcon className="w-4 h-4" />;
      case 'Work': return <Briefcase className="w-4 h-4" />;
      default: return <MapIcon className="w-4 h-4" />;
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="w-32 h-32 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center mb-8 shadow-xl">
          <ShoppingBag className="w-16 h-16 text-slate-200 dark:text-slate-800" />
        </div>
        <h2 className="text-3xl font-black text-slate-900 dark:text-slate-100 mb-3">Your cart is empty</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-10 text-center max-w-xs">Looks like you haven't added anything to your cart yet.</p>
        <button 
          onClick={() => navigate('/')}
          className="bg-brand hover:bg-brand-dark text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-brand/20 transition-all active:scale-95"
        >
          Browse Restaurants
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-12">
          <button onClick={() => navigate(-1)} className="p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <ChevronRight className="w-6 h-6 rotate-180 text-slate-600 dark:text-slate-400" />
          </button>
          <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Checkout</h1>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-10">
            {/* Items List */}
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
              <div className="p-10 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center bg-slate-50/30 dark:bg-slate-800/30">
                <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">Order Summary</h2>
                <span className="bg-brand/10 text-brand px-5 py-1.5 rounded-full text-xs font-black uppercase tracking-widest">{items.length} Items</span>
              </div>
              <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {items.map(item => (
                  <div key={item.id} className="p-10 flex gap-8 group">
                    <div className="relative w-28 h-28 flex-shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-[1.5rem] shadow-md group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 group-hover:text-brand transition-colors mb-1">{item.name}</h3>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{item.category}</p>
                        </div>
                        <button onClick={() => removeItem(item.id)} className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all">
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5 bg-slate-50 dark:bg-slate-800 rounded-2xl p-2 border border-slate-100 dark:border-slate-700 transition-colors">
                          <button onClick={() => updateQuantity(item.id, -1)} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl text-slate-400 transition-all"><Minus className="w-4 h-4" /></button>
                          <span className="font-black text-slate-900 dark:text-slate-100 w-6 text-center text-lg">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-xl text-brand transition-all"><Plus className="w-4 h-4" /></button>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-black text-slate-900 dark:text-slate-100">₹{item.price * item.quantity}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm p-10 transition-colors">
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-brand/10 rounded-2xl flex items-center justify-center">
                    <MapPin className="w-7 h-7 text-brand" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">Delivery Address</h2>
                    <p className="text-sm text-slate-500 font-medium">Select where you want your food delivered</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                {profile?.addresses?.map((addr) => (
                  <button 
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr)}
                    className={`p-6 rounded-[2rem] border-2 text-left transition-all relative overflow-hidden group ${
                      selectedAddress?.id === addr.id 
                      ? 'border-brand bg-brand/5 shadow-lg shadow-brand/5' 
                      : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`${selectedAddress?.id === addr.id ? 'text-brand' : 'text-slate-400'}`}>
                        {getAddressIcon(addr.label)}
                      </div>
                      <span className={`text-xs font-black uppercase tracking-widest ${selectedAddress?.id === addr.id ? 'text-brand' : 'text-slate-500'}`}>
                        {addr.label}
                      </span>
                    </div>
                    <p className={`text-sm leading-relaxed line-clamp-2 ${selectedAddress?.id === addr.id ? 'text-slate-900 dark:text-slate-100 font-bold' : 'text-slate-500'}`}>
                      {addr.address}
                    </p>
                    {selectedAddress?.id === addr.id && (
                      <div className="absolute top-4 right-4">
                        <div className="w-5 h-5 bg-brand rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <AddressManager />
            </div>
          </div>

          {/* Payment Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl p-10 sticky top-28 transition-colors">
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-10 uppercase tracking-tight">Bill Details</h2>
              <div className="space-y-5 mb-10">
                <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                  <span>Item Total</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">₹{totalAmount}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                  <span>Delivery Fee</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">₹{deliveryFee}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                  <span>Taxes (5% GST)</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">₹{taxes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400 font-medium">
                  <span>Platform Fee</span>
                  <span className="text-slate-900 dark:text-slate-100 font-bold">₹{platformFee}</span>
                </div>
                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-lg font-black text-slate-900 dark:text-slate-100 uppercase tracking-tight">Total Pay</span>
                  <span className="text-3xl font-black text-brand">₹{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <button 
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder}
                className="w-full bg-brand hover:bg-brand-dark text-white font-black py-5 rounded-[1.5rem] transition-all shadow-2xl shadow-brand/20 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-95 uppercase tracking-widest text-sm"
              >
                {isPlacingOrder ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing
                  </div>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Place Order
                  </>
                )}
              </button>
              <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-6 leading-relaxed">
                Safe and secure payments. <br /> 100% authentic food.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
