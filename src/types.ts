export type UserRole = 'customer' | 'seller' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  fullName: string;
  createdAt: any; // Firebase Timestamp or ISO string
  isSimulated?: boolean;
}

export interface Shop {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  logo: string; // Tailwind gradient background name or emoji
  description: string;
  category: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: any;
}

export interface Product {
  id: string;
  shopId: string;
  shopName: string;
  name: string;
  description: string;
  image: string; // Emoji, SVG icon name or Unsplash query
  price: number;
  stock: number;
  category: string;
  createdAt: any;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  zip: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  shopId: string;
  shopName: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  total: number;
  status: 'pending' | 'accepted' | 'shipped' | 'completed' | 'cancelled';
  deliveryAddress: DeliveryAddress;
  paymentMethod: 'COD';
  paymentStatus: 'pending' | 'completed';
  createdAt: any;
}
