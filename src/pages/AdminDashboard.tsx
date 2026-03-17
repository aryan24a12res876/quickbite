import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Order, UserProfile, Restaurant } from '../types';
import { RestaurantApproval } from './RestaurantApproval';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Activity, Users, ShoppingBag, Utensils, DollarSign, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState({
    users: 0,
    orders: 0,
    restaurants: 0,
    revenue: 0
  });
  const [activeTab, setActiveTab] = useState('overview');
  const [chartData, setChartData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!isAdmin) return;

    onSnapshot(collection(db, 'users'), (s) => setStats(prev => ({ ...prev, users: s.size })));
    onSnapshot(collection(db, 'restaurants'), (s) => setStats(prev => ({ ...prev, restaurants: s.size })));
    onSnapshot(collection(db, 'orders'), (s) => {
      const orders = s.docs.map(d => d.data() as Order);
      const revenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
      setStats(prev => ({ ...prev, orders: s.size, revenue }));
      
      const sorted = s.docs
        .map(d => ({ id: d.id, ...d.data() } as Order))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 8);
      setRecentOrders(sorted);

      // Generate mock chart data based on real orders
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
      }).reverse();

      const data = last7Days.map(date => ({
        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        revenue: orders
          .filter(o => o.createdAt.startsWith(date))
          .reduce((sum, o) => sum + o.totalAmount, 0),
        orders: orders.filter(o => o.createdAt.startsWith(date)).length
      }));
      setChartData(data);
    });
  }, [isAdmin]);

  if (!isAdmin) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
      <div className="text-center">
        <div className="text-6xl mb-4">🚫</div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Access Denied</h2>
        <p className="text-slate-500 dark:text-slate-400">Admin privileges required.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Admin Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Welcome back, monitoring system health and growth.</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'overview' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800'}`}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab('approvals')}
              className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'approvals' ? 'bg-brand text-white shadow-lg shadow-brand/20' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800'}`}
            >
              Approvals
            </button>
            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="pr-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">System Status</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">All Systems Operational</p>
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'overview' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
              <StatCard 
                icon={<Users className="w-6 h-6" />} 
                label="Total Users" 
                value={stats.users} 
                trend="+12%" 
                color="blue" 
              />
              <StatCard 
                icon={<ShoppingBag className="w-6 h-6" />} 
                label="Total Orders" 
                value={stats.orders} 
                trend="+8%" 
                color="green" 
              />
              <StatCard 
                icon={<Utensils className="w-6 h-6" />} 
                label="Restaurants" 
                value={stats.restaurants} 
                trend="+2" 
                color="orange" 
              />
              <StatCard 
                icon={<DollarSign className="w-6 h-6" />} 
                label="Total Revenue" 
                value={`₹${stats.revenue.toLocaleString()}`} 
                trend="+15%" 
                color="brand" 
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Revenue Growth</h2>
                  <select className="bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-xs font-bold px-4 py-2 outline-none dark:text-white">
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                  </select>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FF304F" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#FF304F" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          borderRadius: '16px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#FF304F" 
                        strokeWidth={4}
                        fillOpacity={1} 
                        fill="url(#colorRev)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-8">
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-8">Order Volume</h2>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }}
                        dy={10}
                      />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          borderRadius: '16px', 
                          border: 'none', 
                          boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' 
                        }}
                      />
                      <Bar dataKey="orders" radius={[6, 6, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#FF304F' : '#e2e8f0'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
                <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                  <h2 className="text-xl font-black text-slate-900 dark:text-white">Recent Orders</h2>
                  <button className="text-brand text-sm font-black uppercase tracking-widest hover:text-brand-dark transition-colors">View All Orders</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest">
                      <tr>
                        <th className="px-8 py-5">Order ID</th>
                        <th className="px-8 py-5">Customer</th>
                        <th className="px-8 py-5">Amount</th>
                        <th className="px-8 py-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {recentOrders.map(order => (
                        <tr key={order.id} className="text-sm hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                          <td className="px-8 py-5 font-bold text-slate-900 dark:text-white">#{order.id.slice(-6)}</td>
                          <td className="px-8 py-5 text-slate-600 dark:text-slate-400">User {order.customerId.slice(-4)}</td>
                          <td className="px-8 py-5 font-black text-slate-900 dark:text-white">₹{order.totalAmount}</td>
                          <td className="px-8 py-5">
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' : 'bg-brand/10 text-brand'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none p-8">
                <h2 className="text-xl font-black text-slate-900 dark:text-white mb-8">System Health</h2>
                <div className="space-y-8">
                  <HealthItem label="API Response Time" value="124ms" status="good" trend="down" />
                  <HealthItem label="Database Load" value="12%" status="good" trend="up" />
                  <HealthItem label="Active Riders" value="42" status="warning" trend="up" />
                  <HealthItem label="Error Rate" value="0.02%" status="good" trend="down" />
                </div>
                
                <div className="mt-12 p-6 bg-brand/5 dark:bg-brand/10 rounded-3xl border border-brand/10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-brand uppercase tracking-widest">Growth Tip</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">Revenue is up 15%</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Your top performing category is "North Indian". Consider running a promotion for "Desserts" to increase average order value.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'approvals' && (
          <RestaurantApproval />
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, trend, color }: any) => {
  const isPositive = trend.startsWith('+');
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none"
    >
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-${color === 'brand' ? 'brand/10' : color + '-100'} dark:bg-${color === 'brand' ? 'brand/20' : color + '-900/30'} text-${color === 'brand' ? 'brand' : color + '-600'} dark:text-${color === 'brand' ? 'brand' : color + '-400'}`}>
        {icon}
      </div>
      <div className="flex items-end justify-between">
        <div>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-black uppercase tracking-widest mb-2">{label}</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{value}</p>
        </div>
        <div className={`flex items-center gap-1 text-xs font-black px-2 py-1 rounded-lg ${isPositive ? 'text-green-600 bg-green-50 dark:bg-green-900/30 dark:text-green-400' : 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400'}`}>
          {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </div>
      </div>
    </motion.div>
  );
};

const HealthItem = ({ label, value, status, trend }: any) => (
  <div className="flex justify-between items-center">
    <div className="flex items-center gap-4">
      <div className={`w-2 h-2 rounded-full ${status === 'good' ? 'bg-green-500' : 'bg-yellow-500'} shadow-[0_0_8px_rgba(34,197,94,0.5)]`} />
      <div>
        <p className="text-sm font-black text-slate-900 dark:text-white">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{value}</p>
      </div>
    </div>
    <div className={`text-[10px] font-black uppercase tracking-widest ${trend === 'up' ? 'text-green-500' : 'text-slate-400'}`}>
      {trend}
    </div>
  </div>
);
