export type AppView =
  | 'home'
  | 'shop'
  | 'product'
  | 'stack'
  | 'checkout'
  | 'about'
  | 'account';

export type AccountTab = 'orders' | 'profile' | 'addresses' | 'wishlist' | 'settings';

export type ProductCategory =
  | 'Protein Snacks'
  | 'Protein Supplements'
  | 'Performance Nutrition'
  | 'Healthy Essentials';

export interface NutritionFactRow {
  label: string;
  value: string;
  indent?: boolean;
  accent?: 'primary' | 'tertiary' | 'muted';
}

export interface ProductReview {
  author: string;
  city: string;
  rating: string;
  comment: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  flavour: string;
  packSize: string;
  flavours: string[];
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  protein: number;
  macroLabel: string;
  rating: number;
  reviews: number;
  badge: 'BESTSELLER' | 'NEW' | 'POPULAR';
  badgeTone: 'primary' | 'secondary' | 'tertiary';
  diet: string[];
  img: string;
  gallery: string[];
  newestRank: number;
  description: string;
  ingredients: string;
  usage: string;
  allergens: string;
  servingSummary: string;
  nutritionFacts: NutritionFactRow[];
  customerReviews: ProductReview[];
}

export interface CartItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  qty: number;
  img: string;
}


export interface OrderRecord {
  id: string;
  date: string;
  status: 'Confirmed' | 'Packed' | 'In Transit' | 'Delivered';

  // Delivery and payment details
  customerName?: string;
  phone?: string;
  email?: string;
  street?: string;
  city: string;
  state?: string;
  pinCode?: string;
  paymentMethod: string;

  // Price breakdown
  subtotal?: number;
  delivery?: number;
  discount?: number;
  couponCode?: string;
  total: number;

  // Ordered products
  itemsSummary: string;
  items: CartItem[];
}


export interface AddressRecord {
  id: string;
  label: string;
  name: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

export interface UserProfile {
  name: string;
  phone: string;
  email: string;
  initials: string;
  whatsappAlerts: boolean;
  restockReminders: boolean;
}
