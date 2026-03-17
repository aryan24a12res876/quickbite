import React from 'react';
import { Star, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Restaurant } from '../types';

interface Props {
  restaurant: Restaurant;
}

export const RestaurantCard: React.FC<Props> = ({ restaurant }) => {
  return (
    <Link 
      to={`/restaurant/${restaurant.id}`}
      className="group bg-white dark:bg-slate-900 rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 dark:border-slate-800 flex flex-col h-full"
    >
      <div className="relative h-56 overflow-hidden">
        <img 
          src={restaurant.image} 
          alt={restaurant.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 py-1 rounded-xl flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-slate-100 shadow-sm">
          <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
          {restaurant.rating}
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
          <span className="bg-brand text-white text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest">View Menu</span>
        </div>

        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center">
            <span className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-6 py-2 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">Closed</span>
          </div>
        )}
      </div>
      
      <div className="p-6 flex-grow flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 group-hover:text-brand transition-colors truncate tracking-tight">
            {restaurant.name}
          </h3>
        </div>
        
        <p className="text-sm text-slate-400 dark:text-slate-500 mb-6 line-clamp-1 font-medium">
          {restaurant.cuisine.join(' • ')}
        </p>
        
        <div className="mt-auto flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 pt-5 border-t border-slate-50 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand" />
            {restaurant.deliveryTime}
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {restaurant.address.split(',')[0]}
          </div>
          <div className="text-slate-900 dark:text-slate-100">
            ₹{restaurant.deliveryFee}
          </div>
        </div>
      </div>
    </Link>
  );
};
