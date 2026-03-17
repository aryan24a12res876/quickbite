import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Restaurant } from '../types';
import { RestaurantCard } from '../components/RestaurantCard';
import { RestaurantSkeleton } from '../components/Skeleton';
import { Search, SlidersHorizontal, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export const Home: React.FC = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'restaurants'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Restaurant));
      setRestaurants(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const categories = [
    { id: 'all', name: 'All', icon: '🍽️' },
    { id: 'pizza', name: 'Pizza', icon: '🍕' },
    { id: 'burger', name: 'Burgers', icon: '🍔' },
    { id: 'sushi', name: 'Sushi', icon: '🍣' },
    { id: 'dessert', name: 'Desserts', icon: '🍰' },
    { id: 'healthy', name: 'Healthy', icon: '🥗' },
  ];

  const filteredRestaurants = restaurants.filter(r => {
    const matchesFilter = filter === 'all' || r.cuisine.some(c => c.toLowerCase().includes(filter.toLowerCase()));
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         r.cuisine.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <section className="mb-12">
        <div className="relative h-[400px] rounded-[2rem] overflow-hidden shadow-2xl">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=1920" 
            alt="Hero" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-12 md:p-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tighter">
                Discover the best <br /> food & drinks
              </h1>
              <div className="flex flex-col md:flex-row gap-4 max-w-3xl">
                <div className="flex-grow bg-white dark:bg-slate-900 rounded-2xl p-2 flex items-center gap-3 shadow-lg transition-colors">
                  <div className="flex items-center gap-2 px-4 border-r border-slate-100 dark:border-slate-800 min-w-[160px]">
                    <MapPin className="w-5 h-5 text-brand" />
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400 truncate">New Delhi</span>
                  </div>
                  <div className="flex-grow flex items-center gap-2 px-4">
                    <Search className="w-5 h-5 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search for restaurant, cuisine or a dish" 
                      className="w-full bg-transparent border-none focus:ring-0 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mb-16">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-8">Inspiration for your first order</h2>
        <div className="flex gap-8 overflow-x-auto pb-6 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className="flex flex-col items-center gap-4 group min-w-[120px]"
            >
              <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl transition-all duration-300 ${
                filter === cat.id 
                ? 'bg-brand text-white shadow-xl scale-110 ring-4 ring-brand/20' 
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 group-hover:shadow-md'
              }`}>
                {cat.icon}
              </div>
              <span className={`text-sm font-bold transition-colors ${filter === cat.id ? 'text-brand' : 'text-slate-600 dark:text-slate-400'}`}>
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Restaurant List */}
      <section>
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Popular Restaurants</h2>
          <button className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-medium hover:text-brand transition-colors">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <RestaurantSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((restaurant) => (
                <motion.div
                  key={restaurant.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <RestaurantCard restaurant={restaurant} />
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">No restaurants found</h3>
                <p className="text-slate-500 dark:text-slate-400">Try adjusting your filters or search query</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
