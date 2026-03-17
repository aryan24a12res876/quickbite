import React, { useState } from 'react';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

export const SeedData: React.FC = () => {
  const { isAdmin } = useAuth();
  const [loading, setLoading] = useState(false);

  const seed = async () => {
    setLoading(true);
    try {
      const restaurants = [
        {
          name: "Burger King",
          description: "Home of the Whopper",
          cuisine: ["Burgers", "American", "Fast Food"],
          rating: 4.2,
          image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&q=80&w=800",
          address: "Connaught Place, New Delhi",
          location: { lat: 28.6304, lng: 77.2177 },
          isOpen: true,
          deliveryFee: 40,
          deliveryTime: "30-35 min",
          ownerId: "system"
        },
        {
          name: "The Pizza Palace",
          description: "Authentic Italian wood-fired pizzas",
          cuisine: ["Pizza", "Italian", "Pasta"],
          rating: 4.5,
          image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800",
          address: "Saket, New Delhi",
          location: { lat: 28.5244, lng: 77.2102 },
          isOpen: true,
          deliveryFee: 30,
          deliveryTime: "25-30 min",
          ownerId: "system"
        },
        {
          name: "Sushi Zen",
          description: "Premium Japanese dining experience",
          cuisine: ["Japanese", "Sushi", "Asian"],
          rating: 4.8,
          image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=800",
          address: "Gurgaon, Sector 29",
          location: { lat: 28.4595, lng: 77.0266 },
          isOpen: true,
          deliveryFee: 60,
          deliveryTime: "45-50 min",
          ownerId: "system"
        },
        {
          name: "Biryani Blues",
          description: "Authentic Hyderabadi Biryani",
          cuisine: ["Biryani", "Indian", "Mughlai"],
          rating: 4.4,
          image: "https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?auto=format&fit=crop&q=80&w=800",
          address: "Cyber Hub, Gurgaon",
          location: { lat: 28.4951, lng: 77.0878 },
          isOpen: true,
          deliveryFee: 45,
          deliveryTime: "35-40 min",
          ownerId: "system"
        },
        {
          name: "Sweet Truth",
          description: "Delicious desserts and cakes",
          cuisine: ["Desserts", "Bakery", "Cakes"],
          rating: 4.6,
          image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=800",
          address: "Hauz Khas, New Delhi",
          location: { lat: 28.5494, lng: 77.2001 },
          isOpen: true,
          deliveryFee: 25,
          deliveryTime: "20-25 min",
          ownerId: "system"
        },
        {
          name: "Healthy Bites",
          description: "Fresh salads and healthy bowls",
          cuisine: ["Healthy", "Salads", "Vegan"],
          rating: 4.3,
          image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800",
          address: "Greater Kailash, New Delhi",
          location: { lat: 28.5482, lng: 77.2326 },
          isOpen: true,
          deliveryFee: 35,
          deliveryTime: "30-35 min",
          ownerId: "system"
        }
      ];

      for (const r of restaurants) {
        const resRef = await addDoc(collection(db, 'restaurants'), r);
        
        // Add menu items based on cuisine
        let menuItems = [
          {
            name: `${r.name} Special`,
            description: "Our signature dish made with fresh ingredients",
            price: 299,
            image: r.image,
            category: "Best Sellers",
            isAvailable: true,
            isVeg: true,
            restaurantId: resRef.id
          }
        ];

        if (r.cuisine.includes("Burgers")) {
          menuItems.push({
            name: "Classic Whopper",
            description: "Flame-grilled beef patty with fresh veggies",
            price: 199,
            image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400",
            category: "Burgers",
            isAvailable: true,
            isVeg: false,
            restaurantId: resRef.id
          });
        }

        if (r.cuisine.includes("Pizza")) {
          menuItems.push({
            name: "Margherita Pizza",
            description: "Classic tomato and mozzarella",
            price: 349,
            image: "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?auto=format&fit=crop&q=80&w=400",
            category: "Pizza",
            isAvailable: true,
            isVeg: true,
            restaurantId: resRef.id
          });
        }

        if (r.cuisine.includes("Biryani")) {
          menuItems.push({
            name: "Chicken Dum Biryani",
            description: "Slow-cooked aromatic rice with tender chicken",
            price: 399,
            image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=400",
            category: "Main Course",
            isAvailable: true,
            isVeg: false,
            restaurantId: resRef.id
          });
        }

        for (const item of menuItems) {
          await addDoc(collection(db, `restaurants/${resRef.id}/menu`), item);
        }
      }
      alert('Database seeded successfully!');
    } catch (error) {
      console.error('Seed error:', error);
      alert('Failed to seed database');
    }
    setLoading(false);
  };

  if (!isAdmin) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button 
        onClick={seed}
        disabled={loading}
        className="bg-slate-900 text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-black transition-colors shadow-xl"
      >
        {loading ? 'Seeding...' : 'Seed Initial Data'}
      </button>
    </div>
  );
};
