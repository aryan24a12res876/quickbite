import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { Truck, MapPin, Check, Navigation, DollarSign } from 'lucide-react';

export const DeliveryDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user) return;

    // Available orders (preparing or accepted but no rider)
    const qAvailable = query(collection(db, 'orders'), where('status', 'in', ['accepted', 'preparing']));
    const unsubAvailable = onSnapshot(qAvailable, (snapshot) => {
      setAvailableOrders(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Order)).filter(o => !o.deliveryPartnerId));
    });

    // My active orders
    const qMy = query(collection(db, 'orders'), where('deliveryPartnerId', '==', user.uid));
    const unsubMy = onSnapshot(qMy, (snapshot) => {
      setMyOrders(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
    });

    return () => {
      unsubAvailable();
      unsubMy();
    };
  }, [user]);

  const acceptOrder = async (orderId: string) => {
    await updateDoc(doc(db, 'orders', orderId), { 
      deliveryPartnerId: user?.uid,
      deliveryPartnerName: user?.displayName,
      status: 'out_for_delivery',
      updatedAt: new Date().toISOString()
    });
  };

  const completeOrder = async (orderId: string) => {
    await updateDoc(doc(db, 'orders', orderId), { 
      status: 'delivered',
      updatedAt: new Date().toISOString()
    });
  };

  if (profile?.role !== 'delivery' && profile?.role !== 'admin') {
    return <div className="py-20 text-center">Access Denied. Only delivery partners can access this panel.</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-6 py-12 md:py-20">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Rider Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Ready for your next delivery, {user?.displayName}?</p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex items-center gap-5 transition-all">
            <div className="p-4 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1">Today's Earnings</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">₹1,240</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Active Deliveries */}
          <section className="lg:col-span-7 space-y-8">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center">
                <Navigation className="w-5 h-5 text-brand" />
              </div>
              Active Deliveries
            </h2>
            <div className="space-y-6">
              {myOrders.filter(o => o.status === 'out_for_delivery').map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border-2 border-brand shadow-2xl shadow-brand/10 dark:shadow-none relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
                  
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                    <div>
                      <span className="px-3 py-1 bg-brand text-white text-[10px] font-black uppercase tracking-widest rounded-lg mb-3 inline-block">
                        Out for Delivery
                      </span>
                      <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Order #{order.id.slice(-6)}</h3>
                    </div>
                    <button 
                      onClick={() => completeOrder(order.id)}
                      className="w-full md:w-auto bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-green-500/20 transition-all uppercase tracking-widest text-xs"
                    >
                      <Check className="w-5 h-5" /> Mark Delivered
                    </button>
                  </div>

                  <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-800 space-y-4 relative z-10">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Delivery Address</p>
                        <p className="text-slate-700 dark:text-slate-300 font-bold leading-relaxed">{order.deliveryAddress}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {myOrders.filter(o => o.status === 'out_for_delivery').length === 0 && (
                <div className="text-center py-20 bg-white dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <Truck className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 font-bold">No active deliveries right now</p>
                  <p className="text-slate-400 dark:text-slate-500 text-sm">Accept a request to get started</p>
                </div>
              )}
            </div>
          </section>

          {/* Available Requests */}
          <section className="lg:col-span-5 space-y-8">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
                <Truck className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              </div>
              Available Requests
            </h2>
            <div className="space-y-4">
              {availableOrders.map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none hover:border-brand/20 transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white text-lg tracking-tight">Order #{order.id.slice(-6)}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-brand font-black">₹{order.totalAmount}</span>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">3.2 km away</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => acceptOrder(order.id)}
                      className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
                    >
                      Accept
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <MapPin className="w-4 h-4 text-slate-300 dark:text-slate-700" />
                    <span className="truncate">{order.deliveryAddress}</span>
                  </div>
                </div>
              ))}
              {availableOrders.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-slate-400 dark:text-slate-600 font-bold">Waiting for new requests...</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
