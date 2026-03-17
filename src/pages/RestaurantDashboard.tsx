import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Order, Restaurant, MenuItem } from '../types';
import { LayoutDashboard, Utensils, ShoppingBag, Settings, Plus, Check, X, Clock } from 'lucide-react';

export const RestaurantDashboard: React.FC = () => {
  const { user, profile } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    if (!user) return;

    // Find restaurant owned by user
    const qRes = query(collection(db, 'restaurants'), where('ownerId', '==', user.uid));
    const unsubRes = onSnapshot(qRes, (snapshot) => {
      if (!snapshot.empty) {
        const resData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Restaurant;
        setRestaurant(resData);

        // Fetch orders for this restaurant
        const qOrders = query(collection(db, 'orders'), where('restaurantId', '==', resData.id));
        onSnapshot(qOrders, (s) => {
          setOrders(s.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
        });

        // Fetch menu
        const qMenu = query(collection(db, `restaurants/${resData.id}/menu`));
        onSnapshot(qMenu, (s) => {
          setMenu(s.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem)));
        });
      }
    });

    return () => unsubRes();
  }, [user]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: new Date().toISOString() });
  };

  if (!restaurant && profile?.role === 'restaurant') {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">You haven't registered your restaurant yet</h2>
        <button className="bg-brand text-white px-6 py-2 rounded-xl font-bold">Register Now</button>
      </div>
    );
  }

  if (profile?.role !== 'restaurant' && profile?.role !== 'admin') {
    return <div className="py-20 text-center">Access Denied. Only restaurant partners can access this panel.</div>;
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 p-6 space-y-8 hidden md:block">
        <div className="flex items-center gap-3 px-4 mb-10">
          <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center">
            <Utensils className="w-6 h-6 text-white" />
          </div>
          <span className="font-black text-xl text-slate-900 dark:text-white tracking-tight">Partner</span>
        </div>
        <div className="space-y-2">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl font-bold transition-all ${activeTab === 'orders' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <ShoppingBag className="w-5 h-5" /> Orders
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl font-bold transition-all ${activeTab === 'menu' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Utensils className="w-5 h-5" /> Menu
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl font-bold transition-all ${activeTab === 'analytics' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <LayoutDashboard className="w-5 h-5" /> Analytics
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl font-bold transition-all ${activeTab === 'settings' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <Settings className="w-5 h-5" /> Settings
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8 md:p-12 overflow-y-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{restaurant?.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your business operations</p>
          </div>
          <div className="flex items-center gap-4">
            <div className={`px-4 py-2 rounded-xl text-xs font-black tracking-widest ${restaurant?.isOpen ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
              {restaurant?.isOpen ? '● OPEN' : '○ CLOSED'}
            </div>
            <button className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-sm hover:shadow-md transition-all">
              <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
          </div>
        </header>

        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <DashboardStat label="New Orders" value={orders.filter(o => o.status === 'pending').length} color="yellow" />
              <DashboardStat label="Preparing" value={orders.filter(o => o.status === 'preparing').length} color="orange" />
              <DashboardStat label="Delivered Today" value={orders.filter(o => o.status === 'delivered').length} color="green" />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
              <div className="p-8 border-b border-slate-50 dark:border-slate-800">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">Active Orders</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">
                    <tr>
                      <th className="px-8 py-5">Order ID</th>
                      <th className="px-8 py-5">Items</th>
                      <th className="px-8 py-5">Total</th>
                      <th className="px-8 py-5">Status</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                        <td className="px-8 py-5 font-bold text-slate-900 dark:text-white">#{order.id.slice(-6)}</td>
                        <td className="px-8 py-5">
                          <div className="flex flex-col gap-1">
                            {order.items.map((i, idx) => (
                              <span key={idx} className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                                {i.name} <span className="text-brand font-bold">x{i.quantity}</span>
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-8 py-5 font-black text-slate-900 dark:text-white">₹{order.totalAmount}</td>
                        <td className="px-8 py-5">
                          <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            order.status === 'preparing' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                            'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex justify-end gap-3">
                            {order.status === 'pending' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, 'preparing')}
                                className="p-3 bg-green-500 text-white rounded-xl hover:bg-green-600 shadow-lg shadow-green-500/20 transition-all"
                                title="Accept Order"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                            {order.status === 'preparing' && (
                              <button 
                                onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                                className="p-3 bg-brand text-white rounded-xl hover:bg-brand-dark shadow-lg shadow-brand/20 transition-all"
                                title="Mark as Out for Delivery"
                              >
                                <Clock className="w-4 h-4" />
                              </button>
                            )}
                            <button className="p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Menu Management</h2>
                <p className="text-slate-500 dark:text-slate-400 font-medium">{menu.length} items in your menu</p>
              </div>
              <button className="bg-brand hover:bg-brand-dark text-white px-6 py-4 rounded-2xl font-black flex items-center gap-3 shadow-xl shadow-brand/20 transition-all uppercase tracking-widest text-xs">
                <Plus className="w-5 h-5" /> Add New Item
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {menu.map(item => (
                <div key={item.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex gap-6 group hover:border-brand/20 transition-all">
                  <div className="w-24 h-24 flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover rounded-2xl shadow-md group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="flex-grow">
                    <h3 className="font-black text-slate-900 dark:text-white text-lg mb-1 group-hover:text-brand transition-colors">{item.name}</h3>
                    <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-3">₹{item.price}</p>
                    <div className={`text-[10px] font-black px-3 py-1 rounded-full w-fit tracking-widest uppercase ${item.isAvailable ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                      {item.isAvailable ? 'AVAILABLE' : 'OUT OF STOCK'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const DashboardStat = ({ label, value, color }: any) => (
  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none">
    <p className="text-slate-500 dark:text-slate-400 text-xs font-black uppercase tracking-widest mb-3">{label}</p>
    <div className="flex items-end gap-3">
      <p className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
      <div className={`w-2 h-2 rounded-full mb-2 bg-${color}-500 shadow-[0_0_8px_rgba(255,48,79,0.3)]`} />
    </div>
  </div>
);
