import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Restaurant, MenuItem } from '../types';
import { useCart } from '../context/CartContext';
import { Star, Clock, MapPin, Plus, Minus, Info, ChevronRight, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const RestaurantDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem, updateQuantity, items } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    const fetchRestaurant = async () => {
      const docRef = doc(db, 'restaurants', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setRestaurant({ id: docSnap.id, ...docSnap.data() } as Restaurant);
      }
      
      const menuQuery = query(collection(db, `restaurants/${id}/menu`));
      const unsubscribe = onSnapshot(menuQuery, (snapshot) => {
        const menuData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
        setMenu(menuData);
        setLoading(false);
      });
      return () => unsubscribe();
    };

    fetchRestaurant();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <div className="h-80 skeleton" />
      <div className="max-w-7xl mx-auto px-4 py-12 flex gap-12">
        <div className="hidden lg:block w-64 space-y-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-10 skeleton rounded-xl" />)}
        </div>
        <div className="flex-grow space-y-12">
          {[1, 2].map(i => (
            <div key={i} className="space-y-6">
              <div className="h-10 w-48 skeleton rounded-lg" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[1, 2, 3, 4].map(j => <div key={j} className="h-48 skeleton rounded-3xl" />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (!restaurant) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
      <h2 className="text-2xl font-bold mb-4">Restaurant not found</h2>
      <button onClick={() => navigate('/')} className="text-brand font-bold">Go back home</button>
    </div>
  );

  const categories = Array.from(new Set(menu.map(item => item.category)));

  return (
    <div className="bg-white dark:bg-slate-950 min-h-screen transition-colors duration-300">
      {/* Header */}
      <div className="relative h-80 md:h-96">
        <img 
          src={restaurant.image} 
          alt={restaurant.name} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 text-white max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                {restaurant.cuisine.map(c => (
                  <span key={c} className="text-xs font-bold bg-white/20 backdrop-blur-md px-3 py-1 rounded-full uppercase tracking-widest">
                    {c}
                  </span>
                ))}
              </div>
              <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight">{restaurant.name}</h1>
              <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
                <div className="flex items-center gap-2 bg-brand px-4 py-2 rounded-xl shadow-lg shadow-brand/20">
                  <Star className="w-4 h-4 text-white fill-white" />
                  <span className="font-bold">{restaurant.rating}</span>
                  <span className="text-white/60 text-xs">| 500+ ratings</span>
                </div>
                <div className="flex items-center gap-2 text-white/90">
                  <Clock className="w-4 h-4" />
                  {restaurant.deliveryTime}
                </div>
                <div className="flex items-center gap-2 text-white/90">
                  <MapPin className="w-4 h-4" />
                  {restaurant.address}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row gap-12">
        {/* Sidebar Navigation */}
        <div className="hidden lg:block w-64 sticky top-28 h-fit">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-6">Menu Categories</h3>
          <nav className="space-y-1">
            {categories.map(category => (
              <a 
                key={category}
                href={`#${category}`}
                className="block px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-brand dark:hover:text-brand font-bold transition-all text-sm"
              >
                {category}
              </a>
            ))}
          </nav>
        </div>

        {/* Menu Section */}
        <div className="flex-grow space-y-16">
          {categories.map(category => (
            <section key={category} id={category} className="scroll-mt-32">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-8 flex items-center gap-6">
                {category}
                <div className="h-px bg-slate-100 dark:bg-slate-800 flex-grow" />
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {menu.filter(m => m.category === category).map((item, idx) => {
                  const cartItem = items.find(i => i.id === item.id);
                  return (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex gap-6 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:border-brand/20 dark:hover:border-brand/40 hover:shadow-2xl hover:shadow-brand/5 transition-all group bg-white dark:bg-slate-900/50 backdrop-blur-sm"
                    >
                      <div className="flex-grow">
                        <div className="flex items-center gap-2 mb-3">
                          {item.isVeg ? (
                            <div className="w-4 h-4 border-2 border-green-600 flex items-center justify-center p-0.5 rounded-sm">
                              <div className="w-full h-full bg-green-600 rounded-full" />
                            </div>
                          ) : (
                            <div className="w-4 h-4 border-2 border-red-600 flex items-center justify-center p-0.5 rounded-sm">
                              <div className="w-full h-full bg-red-600 rounded-full" />
                            </div>
                          )}
                          {item.category === 'Best Sellers' && (
                            <span className="text-[10px] font-bold text-orange-500 bg-orange-50 dark:bg-orange-950/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Bestseller</span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-brand transition-colors">{item.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">{item.description}</p>
                        <p className="text-xl font-black text-slate-900 dark:text-white">₹{item.price}</p>
                      </div>
                      <div className="relative flex-shrink-0 w-32 h-32 md:w-40 md:h-40">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover rounded-3xl shadow-lg group-hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-28 md:w-32">
                          {cartItem ? (
                            <div className="bg-white dark:bg-slate-800 shadow-2xl border border-brand/20 rounded-2xl flex items-center justify-between p-1.5">
                              <button 
                                onClick={() => updateQuantity(item.id, -1)}
                                className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-brand rounded-xl transition-colors"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="font-black text-brand text-lg">{cartItem.quantity}</span>
                              <button 
                                onClick={() => updateQuantity(item.id, 1)}
                                className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-brand rounded-xl transition-colors"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => addItem(item)}
                              className="w-full bg-white dark:bg-slate-800 shadow-2xl border border-slate-100 dark:border-slate-700 text-brand font-black py-3 rounded-2xl hover:bg-brand hover:text-white dark:hover:bg-brand dark:hover:text-white transition-all uppercase text-xs tracking-widest"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Cart Sidebar */}
        <div className="hidden lg:block w-96 sticky top-28 h-fit">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl p-8">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8">Your Order</h2>
            {items.length > 0 ? (
              <div className="space-y-8">
                <div className="max-h-[400px] overflow-y-auto pr-2 space-y-6 no-scrollbar">
                  {items.map(item => (
                    <div key={item.id} className="flex justify-between items-center group">
                      <div className="flex-grow">
                        <p className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-brand transition-colors">{item.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">₹{item.price} x {item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 rounded-xl p-1.5">
                        <button onClick={() => updateQuantity(item.id, -1)} className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-slate-400 transition-all"><Minus className="w-3 h-3" /></button>
                        <span className="text-sm font-black w-4 text-center dark:text-white">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="p-1.5 hover:bg-white dark:hover:bg-slate-700 rounded-lg text-brand transition-all"><Plus className="w-3 h-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="pt-8 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">₹{items.reduce((s, i) => s + i.price * i.quantity, 0)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                    <span>Delivery Fee</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">₹{restaurant.deliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-xl font-black text-slate-900 dark:text-white pt-4">
                    <span>Total</span>
                    <span className="text-brand">₹{items.reduce((s, i) => s + i.price * i.quantity, 0) + restaurant.deliveryFee}</span>
                  </div>
                </div>

                <button 
                  onClick={() => navigate('/cart')}
                  className="w-full bg-brand hover:bg-brand-dark text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-brand/20 uppercase tracking-widest text-sm"
                >
                  Checkout
                </button>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl">🛒</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Your cart is empty</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Add some delicious items to get started!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
