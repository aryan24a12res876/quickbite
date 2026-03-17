import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Clock, MapPin, ChevronRight, CheckCircle2, Truck, Utensils } from 'lucide-react';
import { motion } from 'motion/react';

const StatusStep = ({ active, label }: { active: boolean; label: string }) => (
  <div className="flex flex-col items-center gap-2 relative z-10">
    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
      active ? 'bg-brand text-white shadow-lg shadow-brand/30' : 'bg-white dark:bg-slate-800 text-slate-300 dark:text-slate-600 border-2 border-slate-100 dark:border-slate-700'
    }`}>
      {active ? <CheckCircle2 className="w-6 h-6" /> : <div className="w-2 h-2 bg-slate-200 dark:bg-slate-700 rounded-full" />}
    </div>
    <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-brand' : 'text-slate-400 dark:text-slate-500'}`}>
      {label}
    </span>
  </div>
);

export const Orders: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'orders'),
      where('customerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'accepted': return <CheckCircle2 className="w-5 h-5 text-blue-500" />;
      case 'preparing': return <Utensils className="w-5 h-5 text-orange-500" />;
      case 'out_for_delivery': return <Truck className="w-5 h-5 text-purple-500" />;
      case 'delivered': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      default: return <Package className="w-5 h-5 text-slate-500" />;
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-12 tracking-tight">My Orders</h1>
        
        {orders.length > 0 ? (
          <div className="space-y-8">
            {orders.map((order, idx) => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden hover:shadow-2xl transition-all duration-500 group"
              >
                <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-50/30 dark:bg-slate-800/30">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex items-center justify-center">
                      {getStatusIcon(order.status)}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-black text-slate-900 dark:text-white text-xl">{order.restaurantName}</h3>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-brand/10 text-brand'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Order #{order.id.slice(-6)} • {new Date(order.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-3xl font-black text-slate-900 dark:text-white">₹{order.totalAmount}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest mt-1">{order.paymentStatus}</p>
                  </div>
                </div>
                
                <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
                    <div className="space-y-6">
                      <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Items Ordered</h4>
                      <div className="space-y-4">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-4 group/item">
                            <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 shadow-md">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                            </div>
                            <div className="flex-grow">
                              <p className="text-sm font-black text-slate-900 dark:text-white">{item.name} <span className="text-brand ml-1">x{item.quantity}</span></p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">₹{item.price * item.quantity}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <h4 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Delivery Details</h4>
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 space-y-4">
                        <div className="flex items-start gap-3">
                          <MapPin className="w-5 h-5 text-brand mt-0.5" />
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{order.deliveryAddress}</p>
                        </div>
                        {order.deliveryPartnerName && (
                          <div className="flex items-center gap-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                            <div className="w-10 h-10 bg-brand/10 rounded-full flex items-center justify-center">
                              <Truck className="w-5 h-5 text-brand" />
                            </div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{order.deliveryPartnerName} <span className="text-slate-400 dark:text-slate-500 font-normal">is delivering your order</span></p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tracking Progress */}
                  <div className="relative pt-12 border-t border-slate-50 dark:border-slate-800">
                    <div className="flex justify-between relative z-10">
                      <StatusStep active={['pending', 'accepted', 'preparing', 'out_for_delivery', 'delivered'].includes(order.status)} label="Placed" />
                      <StatusStep active={['accepted', 'preparing', 'out_for_delivery', 'delivered'].includes(order.status)} label="Accepted" />
                      <StatusStep active={['preparing', 'out_for_delivery', 'delivered'].includes(order.status)} label="Preparing" />
                      <StatusStep active={['out_for_delivery', 'delivered'].includes(order.status)} label="On the way" />
                      <StatusStep active={order.status === 'delivered'} label="Delivered" />
                    </div>
                    <div className="absolute top-[5.25rem] left-0 w-full h-1.5 bg-slate-100 dark:bg-slate-800 -z-0 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ 
                          width: order.status === 'pending' ? '0%' : 
                                 order.status === 'accepted' ? '25%' :
                                 order.status === 'preparing' ? '50%' :
                                 order.status === 'out_for_delivery' ? '75%' : '100%'
                        }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="h-full bg-brand shadow-[0_0_10px_rgba(255,48,79,0.5)]" 
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-xl">
            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-8">
              <span className="text-5xl">📦</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3">No orders yet</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium">When you place an order, it will appear here.</p>
            <button 
              onClick={() => navigate('/')}
              className="mt-8 bg-brand text-white font-black px-8 py-4 rounded-2xl hover:bg-brand-dark transition-all shadow-lg shadow-brand/20 uppercase tracking-widest text-xs"
            >
              Order Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
