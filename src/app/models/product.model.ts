export type ProductCategory = 'mobile' | 'accessory' | 'audio' | 'wearable' | 'tablet';

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  brand?: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  category: ProductCategory;
  imageUrl: string;
  images: string[];
  stock: number;
  rating: number;
  reviewsCount?: number;
  reviews?: ProductReview[];
  seller?: string;
  deliveryBy?: string;
  featured?: boolean;
  specs?: {
    [key: string]: string;
  };
  createdAt?: string;
}

export interface ProductQuery {
  category?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest' | 'discount';
}

export interface ShippingAddress {
  name: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  category?: string;
}

export interface Order {
  _id: string;
  orderNumber?: string;
  userId: string;
  userEmail?: string;
  items: OrderItem[];
  subtotal?: number;
  shippingFee?: number;
  tax?: number;
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: 'COD' | 'Card' | 'UPI';
  paymentStatus: 'Pending' | 'Paid' | 'Refunded';
  orderStatus: 'Processing' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: string;
  updatedAt?: string;
}

export interface OrderRequest {
  userId?: string;
  items: OrderItem[];
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentMethod: 'COD' | 'Card' | 'UPI';
}

export interface UserProfile {
  uid: string;
  id?: string;
  email: string;
  name: string;
  displayName: string;
  role: 'admin' | 'user';
  phone?: string;
  defaultAddress?: ShippingAddress | null;
  wishlist?: string[];
  createdAt?: string;
}

export interface AdminStats {
  dbMode: string;
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  lowStockCount: number;
  lowStockProducts: Product[];
  subscribers: number;
  statusBreakdown: Record<string, number>;
  categoryRevenue: Record<string, number>;
  recentOrders: Order[];
}
