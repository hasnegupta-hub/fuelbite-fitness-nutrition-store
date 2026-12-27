
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  AccountTab,
  AddressRecord,
  AppView,
  CartItem,
  OrderRecord,
  Product,
  ProductCategory,
  UserProfile,
} from '../types/fuelbite';
import { IMAGES, PRODUCTS } from '../data/products';

const API_URL = 'http://localhost:5000/api';

interface StoreContextValue {
  view: AppView;
  navigate: (
    view: AppView,
    opts?: {
      productId?: string;
      category?: ProductCategory | 'all';
      accountTab?: AccountTab;
    }
  ) => void;

  selectedProductId: string;
  shopCategoryFilter: ProductCategory | 'all';
  setShopCategoryFilter: (cat: ProductCategory | 'all') => void;
  shopSearchQuery: string;
  setShopSearchQuery: (q: string) => void;
  accountTab: AccountTab;
  setAccountTab: (tab: AccountTab) => void;

  // Database products
  products: Product[];
  productsLoading: boolean;
  productsError: string | null;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (
    item: Omit<CartItem, 'qty'>,
    qty?: number,
    openDrawer?: boolean
  ) => void;
  updateCartQty: (id: string, variant: string, delta: number) => void;
  removeFromCart: (id: string, variant: string) => void;
  clearCart: () => void;

  // Wishlist
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Overlays
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  // Orders
orders: OrderRecord[];

placeOrder: (payload: {
  customerName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: string;
  couponCode: string;
}) => Promise<OrderRecord>;
createPaymentOrder: (payload: {
  customerName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: string;
  couponCode: string;
}) => Promise<{
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}>;
createDemoPayment: (payload: {
  customerName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: string;
  couponCode: string;
}) => Promise<OrderRecord>;

verifyPayment: (payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}) => Promise<OrderRecord>;

  // Profile and addresses
  profile: UserProfile;
  updateProfile: (next: Partial<UserProfile>) => void;
  addresses: AddressRecord[];
  setDefaultAddress: (id: string) => void;
  addAddress: (addr: Omit<AddressRecord, 'id'>) => void;

  // Authentication
  isLoggedIn: boolean;
  authLoading: boolean;
  authError: string | null;

  authenticate: (
    mode: 'login' | 'signup',
    payload: {
      name?: string;
      email: string;
      password: string;
    }
  ) => Promise<boolean>;

  logout: () => Promise<boolean>;
  clearAuthError: () => void;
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

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [view, setView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] =
    useState<string>('rich-choc-whey');

  const [shopCategoryFilter, setShopCategoryFilter] =
    useState<ProductCategory | 'all'>('all');

  const [shopSearchQuery, setShopSearchQuery] = useState('');
  const [accountTab, setAccountTab] = useState<AccountTab>('orders');

  // MongoDB product state
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('fuelbite_cart_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore localStorage errors
    }
    return DEFAULT_CART;
  });

  // Wishlist state
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('fuelbite_wishlist_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore localStorage errors
    }
    return ['pb-protein-brownie', 'classic-creatine'];
  });

  // Orders are loaded from MongoDB after authentication.
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [addresses, setAddresses] = useState<AddressRecord[]>(DEFAULT_ADDRESSES);

  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartSyncEnabled, setCartSyncEnabled] = useState(false);
  const [wishlistSyncEnabled, setWishlistSyncEnabled] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Fetch products from MongoDB
  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error(`Product API failed: ${response.status}`);
        }

        const result = (await response.json()) as {
          data?: Product[];
        };

        if (!Array.isArray(result.data)) {
          throw new Error('Invalid product data received from API');
        }

        if (active) {
          setProducts(result.data);
          setProductsError(null);
          console.log('Products loaded from MongoDB:', result.data.length);
        }
      } catch (error) {
        if (active) {
          setProductsError(
            error instanceof Error
              ? error.message
              : 'Unable to load products'
          );

          console.error('Product loading failed:', error);
        }
      } finally {
        if (active) {
          setProductsLoading(false);
        }
      }
    };

    void fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  // Fetch the logged-in user's cart
  const fetchUserCart = async (): Promise<CartItem[]> => {
    const response = await fetch(`${API_URL}/cart`, {
      method: 'GET',
      credentials: 'include',
    });

    const result = await response.json();

    if (!response.ok || !Array.isArray(result.data)) {
      throw new Error(result.message || 'Unable to load your cart.');
    }

    return result.data as CartItem[];
  };

  // Fetch the logged-in user's wishlist
  const fetchUserWishlist = async (): Promise<string[]> => {
    const response = await fetch(`${API_URL}/wishlist`, {
      method: 'GET',
      credentials: 'include',
    });

    const result = await response.json();

    if (!response.ok || !Array.isArray(result.data)) {
      throw new Error(result.message || 'Unable to load your wishlist.');
    }

    return result.data as string[];
  };

  // Fetch the logged-in user's orders
  const fetchUserOrders = async (): Promise<OrderRecord[]> => {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'GET',
      credentials: 'include',
    });

    const result = await response.json();

    if (!response.ok || !Array.isArray(result.data)) {
      throw new Error(result.message || 'Unable to load your orders.');
    }

    return result.data as OrderRecord[];
  };

  // Restore login session when the website is opened or refreshed.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: 'GET',
          credentials: 'include',
        });

        if (response.status === 401) {
          return;
        }

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || 'Unable to restore session');
        }

        if (active && result.user) {
          const [userCart, userWishlist, userOrders] = await Promise.all([
            fetchUserCart(),
            fetchUserWishlist(),
            fetchUserOrders(),
          ]);

          if (!active) return;

          setCart(userCart);
          setWishlistIds(userWishlist);
          setOrders(userOrders);

          setIsLoggedIn(true);
          setCartSyncEnabled(true);
          setWishlistSyncEnabled(true);

          setProfile((prev) => {
            const name = result.user.name || prev.name;
            const parts = name.trim().split(/\s+/);

            const initials =
              parts.length >= 2
                ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
                : name.slice(0, 2).toUpperCase();

            return {
              ...prev,
              name,
              email: result.user.email,
              phone: result.user.phone || prev.phone,
              initials,
            };
          });
        }
      } catch (error) {
        console.error('Session restoration failed:', error);
      }
    };

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Save guest cart locally
  useEffect(() => {
    if (isLoggedIn) return;

    try {
      localStorage.setItem('fuelbite_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore localStorage errors
    }
  }, [cart, isLoggedIn]);

  // Synchronize logged-in user's cart with MongoDB
  useEffect(() => {
    if (!isLoggedIn || !cartSyncEnabled) return;

    const saveCart = async () => {
      try {
        const response = await fetch(`${API_URL}/cart`, {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ items: cart }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || 'Unable to save cart.');
        }
      } catch (error) {
        console.error('Cart synchronization failed:', error);
      }
    };

    void saveCart();
  }, [cart, isLoggedIn, cartSyncEnabled]);

  // Save guest wishlist locally
  useEffect(() => {
    if (isLoggedIn) return;

    try {
      localStorage.setItem(
        'fuelbite_wishlist_v1',
        JSON.stringify(wishlistIds)
      );
    } catch {
      // Ignore localStorage errors
    }
  }, [wishlistIds, isLoggedIn]);

  // Synchronize logged-in user's wishlist with MongoDB
  useEffect(() => {
    if (!isLoggedIn || !wishlistSyncEnabled) return;

    const saveWishlist = async () => {
      try {
        const response = await fetch(`${API_URL}/wishlist`, {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ productIds: wishlistIds }),
        });

        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || 'Unable to save wishlist.');
        }
      } catch (error) {
        console.error('Wishlist synchronization failed:', error);
      }
    };

    void saveWishlist();
  }, [wishlistIds, isLoggedIn, wishlistSyncEnabled]);

  // Navigation
  const navigate = (
    nextView: AppView,
    opts?: {
      productId?: string;
      category?: ProductCategory | 'all';
      accountTab?: AccountTab;
    }
  ) => {
    if (opts?.productId) {
      const exists = products.some((p) => p.id === opts.productId);
      if (exists) {
        setSelectedProductId(opts.productId);
      }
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

  // Cart functions
  const addToCart = (
    item: Omit<CartItem, 'qty'>,
    qty = 1,
    openDrawer = true
  ) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.id === item.id && i.variant === item.variant
      );

      if (existing) {
        return prev.map((i) =>
          i.id === item.id && i.variant === item.variant
            ? { ...i, qty: i.qty + qty }
            : i
        );
      }

      return [...prev, { ...item, qty }];
    });

    if (openDrawer) setCartOpen(true);
  };

  const updateCartQty = (id: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.id === id && i.variant === variant
            ? { ...i, qty: i.qty + delta }
            : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const removeFromCart = (id: string, variant: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.id === id && i.variant === variant))
    );
  };

  const clearCart = () => setCart([]);

  // Wishlist functions
  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) =>
    wishlistIds.includes(productId);

  // Place order and save it in MongoDB
 const placeOrder = async ({
  customerName,
  phone,
  email,
  street,
  city,
  state,
  pinCode,
  paymentMethod,
  couponCode,
}: {
  customerName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  paymentMethod: string;
  couponCode: string;
}): Promise<OrderRecord> => {
  if (!isLoggedIn) {
    throw new Error('Please log in before placing an order.');
  }

  if (cart.length === 0) {
    throw new Error('Your cart is empty.');
  }

  const response = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      customerName,
      phone,
      email,
      street,
      city,
      state,
      pinCode,
      paymentMethod,
      couponCode,
      items: cart,
    }),
  });

  const result = await response.json();

  if (!response.ok || !result.data) {
    throw new Error(result.message || 'Unable to place your order.');
  }

  const savedOrder = result.data as OrderRecord;

  setOrders((prev) => [savedOrder, ...prev]);
  setCart([]);

  return savedOrder;
};
  // Create Razorpay order
  const createPaymentOrder = async (payload: {
    customerName: string;
    phone: string;
    email: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
    paymentMethod: string;
    couponCode: string;
  }) => {
    if (!isLoggedIn) {
      throw new Error('Please log in before making a payment.');
    }

    if (cart.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const response = await fetch(`${API_URL}/payments/create-order`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        items: cart,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.data) {
      throw new Error(result.message || 'Unable to start payment.');
    }

    return result.data;
  };

  // Verify Razorpay payment and save order
  const verifyPayment = async (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<OrderRecord> => {
    const response = await fetch(`${API_URL}/payments/verify`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok || !result.data) {
      throw new Error(result.message || 'Payment verification failed.');
    }

    const savedOrder = result.data as OrderRecord;

    setOrders((prev) => [savedOrder, ...prev]);
    setCart([]);

    return savedOrder;
  };
    // Create a clearly labelled demo payment order (no real payment).
  const createDemoPayment = async (payload: {
    customerName: string;
    phone: string;
    email: string;
    street: string;
    city: string;
    state: string;
    pinCode: string;
    paymentMethod: string;
    couponCode: string;
  }): Promise<OrderRecord> => {
    if (!isLoggedIn) {
      throw new Error('Please log in before making a payment.');
    }

    if (cart.length === 0) {
      throw new Error('Your cart is empty.');
    }

    const response = await fetch(`${API_URL}/payments/demo`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        items: cart,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.data) {
      throw new Error(result.message || 'Unable to create demo order.');
    }

    const savedOrder = result.data as OrderRecord;

    setOrders((prev) => [savedOrder, ...prev]);
    setCart([]);

    return savedOrder;
  };
  // Update customer profile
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

  // Real signup and login API
  const authenticate = async (
    mode: 'login' | 'signup',
    payload: {
      name?: string;
      email: string;
      password: string;
    }
  ): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const endpoint = mode === 'signup' ? 'signup' : 'login';

      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setAuthError(result.message || 'Authentication failed.');
        return false;
      }

      if (!result.user) {
        throw new Error('Authentication response did not contain a user.');
      }

      const [userCart, userWishlist, userOrders] = await Promise.all([
        fetchUserCart(),
        fetchUserWishlist(),
        fetchUserOrders(),
      ]);

      setCart(userCart);
      setWishlistIds(userWishlist);
      setOrders(userOrders);

      setIsLoggedIn(true);
      setCartSyncEnabled(true);
      setWishlistSyncEnabled(true);

      updateProfile({
        name: result.user.name,
        email: result.user.email,
        ...(result.user.phone ? { phone: result.user.phone } : {}),
      });

      setAuthError(null);
      return true;
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to the authentication server.'
      );
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const logout = async (): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);

    try {
      const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Unable to log out.');
      }

      setCartSyncEnabled(false);
      setWishlistSyncEnabled(false);

      // Restore guest cart
      try {
        const guestCart = localStorage.getItem('fuelbite_cart_v1');
        setCart(guestCart ? JSON.parse(guestCart) : []);
      } catch {
        setCart([]);
      }

      // Restore guest wishlist
      try {
        const guestWishlist = localStorage.getItem('fuelbite_wishlist_v1');

        setWishlistIds(
          guestWishlist ? JSON.parse(guestWishlist) : []
        );
      } catch {
        setWishlistIds([]);
      }

      setOrders([]);
      setIsLoggedIn(false);

      setProfile((prev) => ({
        ...prev,
        name: '',
        email: '',
        phone: '',
        initials: 'FB',
      }));

      return true;
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Logout failed.'
      );
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const clearAuthError = () => setAuthError(null);

  // Address functions
  const setDefaultAddress = (id: string) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  };

  const addAddress = (addr: Omit<AddressRecord, 'id'>) => {
    const id = `addr-${Date.now()}`;

    setAddresses((prev) => [
      ...prev.map((a) => (addr.isDefault ? { ...a, isDefault: false } : a)),
      { ...addr, id },
    ]);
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

        // Database products
        products,
        productsLoading,
        productsError,

        // Cart
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,

        // Wishlist
        wishlistIds,
        toggleWishlist,
        isWishlisted,

        // Overlays
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,

        // Orders
               // Orders
       orders,
placeOrder,
createPaymentOrder,
createDemoPayment,
verifyPayment,

        // Profile and addresses
        profile,
        updateProfile,
        addresses,
        setDefaultAddress,
        addAddress,

        // Authentication
        isLoggedIn,
        authLoading,
        authError,
        authenticate,
        logout,
        clearAuthError,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);

  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }

  return ctx;
}
