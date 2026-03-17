export type UserRole = 'customer' | 'restaurant' | 'delivery' | 'admin';

export interface Address {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  address: string;
  isDefault: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  phoneNumber?: string;
  addresses?: Address[];
  createdAt: string;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  cuisine: string[];
  rating: number;
  image: string;
  address: string;
  location: { lat: number; lng: number };
  isOpen: boolean;
  deliveryFee: number;
  deliveryTime: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isAvailable: boolean;
  isVeg: boolean;
}

export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  restaurantName: string;
  restaurantOwnerId: string;
  deliveryPartnerId?: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: 'pending' | 'paid' | 'failed';
  deliveryAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem extends MenuItem {
  quantity: number;
}
