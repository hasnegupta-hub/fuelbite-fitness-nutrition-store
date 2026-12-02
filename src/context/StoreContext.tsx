import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AccountTab,
  AddressRecord,
  AppView,
  CartItem,
  OrderRecord,
  ProductCategory,
  UserProfile,
} from '../types/fuelbite';
import { IMAGES, PRODUCTS } from '../data/products';

interface StoreContextValue {
  view: AppView;
  navigate: (view: AppView, opts?: { productId?: string; category?: ProductCategory | 'all'; accountTab?: AccountTab }) => void;
  selectedProductId: string;
  shopCategoryFilter: ProductCategory | 'all';
  setShopCategoryFilter: (cat: ProductCategory | 'all') => void;
  shopSearchQuery: string;
  setShopSearchQuery: (q: string) => void;
  accountTab: AccountTab;
  setAccountTab: (tab: AccountTab) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number, openDrawer?: boolean) => void;
  updateCartQty: (id: string, variant: string, delta: number) => void;
  removeFromCart: (id: string, variant: string) => void;
  clearCart: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  orders: OrderRecord[];
  placeOrder: (payload: {
    customerName: string;
    city: string;
    paymentMethod: string;
    finalTotal: number;
  }) => OrderRecord;

  profile: UserProfile;
  updateProfile: (next: Partial<UserProfile>) => void;
  addresses: AddressRecord[];
  setDefaultAddress: (id: string) => void;
  addAddress: (addr: Omit<AddressRecord, 'id'>) => void;

  isLoggedIn: boolean;
  loginOrSignup: (name: string, email: string) => void;
}

const DEFAULT_CART: CartItem[] = [
  {
    id: 'rich-choc-whey',
    name: 'Rich Chocolate Whey Protein',
    variant: 'Double Dutch Cocoa • 1 kg',
    price: 2499,
    qty: 1,
    img: IMAGES.wheyChoc,
  },
  {
    id: 'choco-crunch-bar',
    name: 'Choco Crunch Protein Bar',
    variant: 'Belgian Dark Cocoa • Box of 6',
    price: 749,
    qty: 1,
    img: IMAGES.chocoBar,
  },
];

const DEFAULT_ORDERS: OrderRecord[] = [
  {
    id: 'FB-2026-8419',
    date: 'Dec 1, 10:15 AM',
    status: 'In Transit',
    city: 'Bengaluru',
    paymentMethod: 'Paid via UPI',
    total: 3248,
    itemsSummary: 'Rich Chocolate Whey (1kg) + Choco Crunch Bar (Box of 6)',
    items: DEFAULT_CART,
  },
  {
    id: 'FB-2026-7902',
    date: 'Nov 14',
    status: 'Delivered',
    city: 'Bengaluru',
    paymentMethod: 'Paid via UPI',
    total: 3299,
    itemsSummary: 'Everyday Stack (Whey 1kg + PB Brownies + Peanut Butter)',
    items: [
      {
        id: 'everyday-stack',
        name: 'Everyday Stack',
        variant: 'Whey + Brownies + PB',
        price: 3299,
        qty: 1,
        img: IMAGES.wheyChoc,
      },
    ],
  },
];

const DEFAULT_ADDRESSES: AddressRecord[] = [
  {
    id: 'addr-home',
    label: 'DEFAULT • HOME',
    name: 'Rohan Kulkarni',
    street: '402, Indiranagar 12th Main, HAL 2nd Stage',
    city: 'Bengaluru',
    state: 'KA',
    pinCode: '560038',
    isDefault: true,
  },
  {
    id: 'addr-campus',
    label: 'HOSTEL / CAMPUS',
    name: 'Rohan Kulkarni',
    street: 'Block B-204, Viman Nagar',
    city: 'Pune',
    state: 'MH',
    pinCode: '411014',
    isDefault: false,
  },
];

const DEFAULT_PROFILE: UserProfile = {
  name: 'Rohan Kulkarni',
  phone: '+91 98765 43210',
  email: 'rohan@fuelbite.in',
  initials: 'RK',
  whatsappAlerts: true,
  restockReminders: true,
};

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>('rich-choc-whey');
  const [shopCategoryFilter, setShopCategoryFilter] = useState<ProductCategory | 'all'>('all');
  const [shopSearchQuery, setShopSearchQuery] = useState<string>('');
  const [accountTab, setAccountTab] = useState<AccountTab>('orders');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('fuelbite_cart_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CART;
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fuelbite_wishlist_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return ['pb-protein-brownie', 'classic-creatine'];
  });

  const [orders, setOrders] = useState<OrderRecord[]>(DEFAULT_ORDERS);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [addresses, setAddresses] = useState<AddressRecord[]>(DEFAULT_ADDRESSES);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('fuelbite_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('fuelbite_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  const navigate = (
    nextView: AppView,
    opts?: { productId?: string; category?: ProductCategory | 'all'; accountTab?: AccountTab }
  ) => {
    if (opts?.productId) {
      const exists = PRODUCTS.some((p) => p.id === opts.productId);
      if (exists) setSelectedProductId(opts.productId);
    }
    if (opts?.category !== undefined) {
      setShopCategoryFilter(opts.category);
    }
    if (opts?.accountTab) {
      setAccountTab(opts.accountTab);
    }
    setView(nextView);
    setCartOpen(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (item: Omit<CartItem, 'qty'>, qty = 1, openDrawer = true) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id && i.variant === item.variant);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id && i.variant === item.variant ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { ...item, qty }];
    });
    if (openDrawer) setCartOpen(true);
  };

  const updateCartQty = (id: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id && i.variant === variant ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id: string, variant: string) => {
    setCart((prev) => prev.filter((i) => !(i.id === id && i.variant === variant)));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  const placeOrder = ({
    city,
    paymentMethod,
    finalTotal,
  }: {
    customerName: string;
    city: string;
    paymentMethod: string;
    finalTotal: number;
  }): OrderRecord => {
    const newOrder: OrderRecord = {
      id: `FB-2026-${Math.floor(8420 + Math.random() * 900)}`,
      date: 'Just now',
      status: 'Confirmed',
      city: city || 'Bengaluru',
      paymentMethod,
      total: finalTotal,
      itemsSummary: cart.map((i) => `${i.name} × ${i.qty}`).join(' + '),
      items: [...cart],
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const updateProfile = (next: Partial<UserProfile>) => {
    setProfile((prev) => {
      const updated = { ...prev, ...next };
      if (next.name) {
        const parts = next.name.trim().split(/\s+/);
        updated.initials =
          parts.length >= 2
            ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
            : next.name.slice(0, 2).toUpperCase();
      }
      return updated;
    });
  };

  const setDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const addAddress = (addr: Omit<AddressRecord, 'id'>) => {
    const id = `addr-${Date.now()}`;
    setAddresses((prev) => [
      ...prev.map((a) => (addr.isDefault ? { ...a, isDefault: false } : a)),
      { ...addr, id },
    ]);
  };

  const loginOrSignup = (name: string, email: string) => {
    setIsLoggedIn(true);
    updateProfile({
      name: name || profile.name,
      email: email || profile.email,
    });
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        view,
        navigate,
        selectedProductId,
        shopCategoryFilter,
        setShopCategoryFilter,
        shopSearchQuery,
        setShopSearchQuery,
        accountTab,
        setAccountTab,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        orders,
        placeOrder,
        profile,
        updateProfile,
        addresses,
        setDefaultAddress,
        addAddress,
        isLoggedIn,
        loginOrSignup,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
