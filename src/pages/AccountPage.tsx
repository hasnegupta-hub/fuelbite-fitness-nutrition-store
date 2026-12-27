
import React, { useState } from 'react';
import {
  BadgeCheck,
  Heart,
  MapPin,
  Settings,
  Truck,
  X,
  Package,
  CheckCircle2,
  Clock,
  ShoppingBag,
  CreditCard,
  User,
  Mail,
  Phone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AccountTab, OrderRecord } from '../types/fuelbite';
import { SmartImage } from '../components/SmartImage';

export const AccountPage: React.FC = () => {
  const {
    accountTab,
    setAccountTab,
    orders,
    profile,
    updateProfile,
    addresses,
    setDefaultAddress,
    addAddress,
    wishlistIds,
    toggleWishlist,
    addToCart,
    navigate,
    authenticate,
    authLoading,
    authError,
    clearAuthError,
    logout,
    products,
  } = useStore();

  const [nameInput, setNameInput] = useState(profile.name);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [profileSaved, setProfileSaved] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('GYM / WORK');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('Karnataka');
  const [newPin, setNewPin] = useState('');

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder =
    orders.find((order) => order.id === selectedOrderId) ?? orders[0];

  const wishlistProducts = products.filter((p) =>
    wishlistIds.includes(p.id)
  );

  const tabs: Array<{
    id: AccountTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'orders',
      label: 'Orders & Tracking',
      icon: <Truck className="w-[18px] h-[18px]" />,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: <BadgeCheck className="w-[18px] h-[18px]" />,
    },
    {
      id: 'addresses',
      label: 'Saved Addresses',
      icon: <MapPin className="w-[18px] h-[18px]" />,
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: <Heart className="w-[18px] h-[18px]" />,
    },
    {
      id: 'settings',
      label: 'Account Settings',
      icon: <Settings className="w-[18px] h-[18px]" />,
    },
  ];

  const formatPrice = (amount?: number) =>
    `₹${(amount ?? 0).toLocaleString('en-IN')}`;

  const getOrderRank = (status: OrderRecord['status']) => {
    switch (status) {
      case 'Confirmed':
        return 1;
      case 'Packed':
        return 2;
      case 'In Transit':
        return 3;
      case 'Delivered':
        return 4;
      default:
        return 1;
    }
  };

  const orderSteps = [
    { rank: 1, label: 'ORDER CONFIRMED', description: 'Your order has been received' },
    { rank: 2, label: 'PACKED', description: 'Your items have been packed' },
    { rank: 3, label: 'IN TRANSIT', description: 'Your order is on its way' },
    { rank: 4, label: 'DELIVERED', description: 'Your order has been delivered' },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();

    updateProfile({
      name: nameInput,
      phone: phoneInput,
      email: emailInput,
    });

    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();

    if (!newStreet.trim() || !newCity.trim()) return;

    addAddress({
      label: newLabel.toUpperCase(),
      name: profile.name,
      street: newStreet.trim(),
      city: newCity.trim(),
      state: newState.trim(),
      pinCode: newPin,
      isDefault: false,
    });

    setNewStreet('');
    setNewCity('');
    setNewPin('');
    setShowAddAddress(false);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();

    const success = await authenticate(authMode, {
      name: authMode === 'signup' ? authName.trim() : undefined,
      email: authEmail.trim(),
      password: authPassword,
    });

    if (success) {
      setNameInput(authMode === 'signup' ? authName.trim() : profile.name);
      setEmailInput(authEmail.trim());
      setAuthModalOpen(false);
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
      clearAuthError();
    }
  };

  const handleLogout = async () => {
    const success = await logout();

    if (success) {
      setAccountTab('orders');
      setAuthMode('login');
      setAuthModalOpen(true);
      setAuthEmail('');
      setAuthPassword('');
      clearAuthError();
    }
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    clearAuthError();
  };

  const changeAuthMode = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setAuthPassword('');
    clearAuthError();
  };

  const handleReorder = (order: OrderRecord) => {
    order.items.forEach((item, index) => {
      addToCart(
        {
          id: item.id,
          name: item.name,
          variant: item.variant,
          price: item.price,
          img: item.img,
        },
        item.qty,
        index === order.items.length - 1
      );
    });

    navigate('shop', { category: 'all' });
  };

  const renderOrderDetails = (order: OrderRecord) => {
    const rank = getOrderRank(order.status);

    return (
      <div className="flex flex-col gap-5">
        {/* Tracking timeline */}
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div>
              <p className="font-mono text-[10px] text-primary font-bold uppercase tracking-widest">
                ORDER TRACKING
              </p>
              <h3 className="font-headline text-xl font-bold uppercase text-on-surface mt-1">
                Delivery Progress
              </h3>
            </div>
            <Truck className="w-7 h-7 text-primary" />
          </div>

          <div className="flex flex-col gap-0">
            {orderSteps.map((step, index) => {
              const completed = rank >= step.rank;
              const current = rank === step.rank;

              return (
                <div key={step.rank} className="flex gap-4 min-h-[76px]">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border ${
                        completed
                          ? 'bg-primary border-primary text-on-primary'
                          : 'border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>

                    {index !== orderSteps.length - 1 && (
                      <div
                        className={`w-[2px] flex-1 min-h-[30px] ${
                          rank > step.rank
                            ? 'bg-primary'
                            : 'bg-outline-variant'
                        }`}
                      />
                    )}
                  </div>

                  <div className="pb-5">
                    <p
                      className={`font-mono text-[11px] font-bold uppercase ${
                        completed ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {step.label}
                      {current ? ' • CURRENT STATUS' : ''}
                    </p>
                    <p className="font-body text-[12px] text-on-surface-variant mt-1">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[10px] font-mono text-on-surface-variant border-t border-outline-variant pt-3">
            Tracking reflects the order status currently saved in your account.
            Live courier tracking is not connected yet.
          </p>
        </div>

        {/* Product breakdown */}
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-5 sm:p-6">
          <div className="flex items-center gap-2 border-b border-outline-variant pb-3 mb-4">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <h3 className="font-headline text-xl font-bold uppercase text-on-surface">
              Items Ordered
            </h3>
          </div>

          <div className="flex flex-col gap-4">
            {order.items.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="flex items-center gap-3 sm:gap-4"
              >
                {item.img ? (
                  <SmartImage
                    src={item.img}
                    alt={item.name}
                    className="w-16 h-16 rounded object-cover shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded bg-surface flex items-center justify-center shrink-0">
                    <Package className="w-6 h-6 text-on-surface-variant" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-title text-[14px] font-semibold text-on-surface">
                    {item.name}
                  </p>
                  <p className="font-body text-[11px] text-on-surface-variant mt-1">
                    {item.variant}
                  </p>
                  <p className="font-mono text-[10px] text-on-surface-variant mt-1">
                    QTY: {item.qty}
                  </p>
                </div>

                <p className="font-mono text-[13px] font-semibold text-primary shrink-0">
                  {formatPrice(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-5">
            <div className="flex items-center gap-2 border-b border-outline-variant pb-3 mb-3">
              <MapPin className="w-5 h-5 text-primary" />
              <h3 className="font-headline text-[17px] font-bold uppercase text-on-surface">
                Delivery Address
              </h3>
            </div>

            <p className="font-title text-[14px] font-semibold text-on-surface">
              {order.customerName || 'Customer'}
            </p>

            <p className="font-body text-[12px] text-on-surface-variant mt-2 leading-6">
              {order.street || 'Address not available'}
              <br />
              {order.city}
              {order.state ? `, ${order.state}` : ''}
              {order.pinCode ? ` - ${order.pinCode}` : ''}
            </p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-md p-5">
            <div className="flex items-center gap-2 border-b border-outline-variant pb-3 mb-3">
              <User className="w-5 h-5 text-primary" />
              <h3 className="font-headline text-[17px] font-bold uppercase text-on-surface">
                Contact Details
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              {order.phone && (
                <p className="flex items-center gap-2 text-[12px] text-on-surface-variant break-all">
                  <Phone className="w-4 h-4 text-primary shrink-0" />
                  {order.phone}
                </p>
              )}

              {order.email && (
                <p className="flex items-center gap-2 text-[12px] text-on-surface-variant break-all">
                  <Mail className="w-4 h-4 text-primary shrink-0" />
                  {order.email}
                </p>
              )}

              {!order.phone && !order.email && (
                <p className="text-[12px] text-on-surface-variant">
                  Contact information is unavailable for this order.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Payment and bill */}
        <div className="bg-surface-container-low border border-outline-variant rounded-md p-5 sm:p-6">
          <div className="flex items-center gap-2 border-b border-outline-variant pb-3 mb-4">
            <CreditCard className="w-5 h-5 text-primary" />
            <h3 className="font-headline text-xl font-bold uppercase text-on-surface">
              Payment Summary
            </h3>
          </div>

          <div className="flex flex-col gap-3 font-mono text-[12px]">
            <div className="flex justify-between gap-3 text-on-surface-variant">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>

            <div className="flex justify-between gap-3 text-on-surface-variant">
              <span>Delivery Fee</span>
              <span>
                {(order.delivery ?? 0) === 0
                  ? 'FREE'
                  : formatPrice(order.delivery)}
              </span>
            </div>

            {(order.discount ?? 0) > 0 && (
              <div className="flex justify-between gap-3 text-primary">
                <span>
                  Discount {order.couponCode ? `(${order.couponCode})` : ''}
                </span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}

            <div className="border-t border-outline-variant pt-3 flex justify-between gap-3 text-on-surface font-bold text-[15px]">
              <span>Grand Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>

            <div className="border-t border-outline-variant pt-3 flex justify-between gap-3 text-on-surface-variant">
              <span>Payment Method</span>
              <span className="text-primary uppercase">
                {order.paymentMethod}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleReorder(order)}
          className="w-full sm:w-fit bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-6 py-3 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            Reorder These Items
          </span>
        </button>
      </div>
    );
  };

  return (
    <main id="top" className="min-h-screen py-10 md:py-12">
      <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* ACCOUNT SIDEBAR */}
        <aside className="lg:col-span-3 bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-6">
          <div className="flex items-center gap-3 min-w-0 border-b border-outline-variant pb-4">
            <div className="w-12 h-12 rounded bg-primary text-on-primary flex items-center justify-center font-display text-[24px] font-extrabold uppercase shrink-0">
              {profile.initials}
            </div>

            <div className="min-w-0">
              <h1 className="font-title text-[16px] font-semibold text-on-surface truncate">
                {profile.name}
              </h1>
              <p className="font-mono text-[11px] font-semibold text-primary uppercase">
                FUEL CLUB • MEMBER
              </p>
            </div>
          </div>

          <nav aria-label="Account Sections" className="flex flex-col gap-1.5">
            {tabs.map((tab) => {
              const active = accountTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAccountTab(tab.id)}
                  className={`text-left px-3.5 py-2.5 rounded font-label text-[12px] font-bold uppercase tracking-wider flex items-center gap-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface hover:bg-surface'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              clearAuthError();
              setAuthModalOpen(true);
            }}
            className="w-full py-2.5 px-3 rounded bg-surface border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-mono text-[11px] font-semibold uppercase transition-colors cursor-pointer"
          >
            Switch Account / Sign Up
          </button>
        </aside>

        {/* MAIN ACCOUNT PANEL */}
        <div className="lg:col-span-9 flex flex-col gap-6">

          {/* ORDERS & TRACKING */}
          {accountTab === 'orders' && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-bold text-primary uppercase tracking-widest">
                    YOUR FUELBITE ACCOUNT
                  </p>
                  <h2 className="font-headline text-[30px] font-extrabold uppercase text-on-surface mt-1">
                    Orders & Tracking
                  </h2>
                </div>
                <p className="font-mono text-[11px] text-on-surface-variant">
                  {orders.length} ORDER{orders.length === 1 ? '' : 'S'}
                </p>
              </div>

              {orders.length === 0 ? (
                <div className="bg-surface-container-low border border-outline-variant rounded-md p-10 text-center flex flex-col items-center gap-4">
                  <Package className="w-12 h-12 text-primary" />
                  <h3 className="font-headline text-xl font-bold uppercase text-on-surface">
                    No Orders Yet
                  </h3>
                  <p className="font-body text-[13px] text-on-surface-variant max-w-sm">
                    Your next favourite fuel is waiting. Explore the FUELBITE
                    collection and place your first order.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('shop', { category: 'all' })}
                    className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-6 py-3 rounded cursor-pointer"
                  >
                    Explore Shop
                  </button>
                </div>
              ) : (
                <>
                  {/* Order selector */}
                  <div className="bg-surface-container-low border border-outline-variant rounded-md p-5">
                    <h3 className="font-headline text-[18px] font-bold uppercase text-on-surface mb-4">
                      Your Order History
                    </h3>

                    <div className="flex flex-col gap-3">
                      {orders.map((order) => (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => setSelectedOrderId(order.id)}
                          className={`w-full text-left rounded border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                            selectedOrder?.id === order.id
                              ? 'border-primary bg-primary/5'
                              : 'border-outline-variant bg-surface hover:border-primary'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] text-primary font-bold uppercase">
                              ORDER #{order.id}
                            </p>
                            <p className="font-title text-[14px] font-semibold text-on-surface mt-1">
                              {order.itemsSummary}
                            </p>
                            <p className="font-mono text-[10px] text-on-surface-variant mt-1">
                              {order.date}
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                            <div className="text-left sm:text-right">
                              <p className="font-mono text-[13px] font-bold text-on-surface">
                                {formatPrice(order.total)}
                              </p>
                              <p className="font-mono text-[10px] uppercase text-primary mt-1">
                                {order.status}
                              </p>
                            </div>
                            <span className="font-mono text-[10px] uppercase text-primary">
                              {selectedOrder?.id === order.id ? 'Selected' : 'View'}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selected order detail */}
                  {selectedOrder && (
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <div>
                          <p className="font-mono text-[10px] text-primary font-bold uppercase tracking-widest">
                            ORDER DETAILS
                          </p>
                          <h3 className="font-headline text-[23px] font-extrabold uppercase text-on-surface">
                            #{selectedOrder.id}
                          </h3>
                        </div>

                        <span className="w-fit px-3 py-1.5 rounded border border-primary text-primary font-mono text-[11px] font-bold uppercase">
                          {selectedOrder.status}
                        </span>
                      </div>

                      {renderOrderDetails(selectedOrder)}
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* PROFILE */}
          {accountTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-6"
            >
              <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface border-b border-outline-variant pb-3">
                Profile Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-bold uppercase text-on-surface-variant">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-bold uppercase text-on-surface-variant">
                    Mobile Number
                  </span>
                  <input
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    className="bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span className="font-label text-[12px] font-bold uppercase text-on-surface-variant">
                    Email
                  </span>
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="submit"
                  className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-6 py-2.5 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
                >
                  Save Changes
                </button>

                {profileSaved && (
                  <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                    Profile updated!
                  </span>
                )}
              </div>
            </form>
          )}

          {/* SAVED ADDRESSES */}
          {accountTab === 'addresses' && (
            <section className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface">
                  Saved Addresses
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddAddress((v) => !v)}
                  className="font-mono text-[11px] font-semibold text-primary uppercase hover:underline cursor-pointer"
                >
                  {showAddAddress ? 'Cancel' : '+ Add Address'}
                </button>
              </div>

              {showAddAddress && (
                <form
                  onSubmit={handleAddAddress}
                  className="bg-surface border border-outline-variant rounded p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  <input
                    type="text"
                    required
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Label (e.g. GYM / OFFICE)"
                    className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-[13px] text-on-surface"
                  />
                  <input
                    type="text"
                    required
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    placeholder="Street / Flat Address"
                    className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-[13px] text-on-surface"
                  />
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="City"
                    className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-[13px] text-on-surface"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newState}
                      onChange={(e) => setNewState(e.target.value)}
                      placeholder="State"
                      className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-[13px] text-on-surface"
                    />
                    <input
                      type="text"
                      required
                      pattern="[0-9]{6}"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      placeholder="PIN Code"
                      className="bg-surface-container-low border border-outline-variant rounded px-3 py-2 text-[13px] text-on-surface"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-2 bg-primary text-on-primary font-label text-[12px] font-bold uppercase py-2 rounded cursor-pointer"
                  >
                    Save Address
                  </button>
                </form>
              )}

              {addresses.length === 0 ? (
                <p className="text-center py-8 text-[13px] text-on-surface-variant">
                  You haven't saved any addresses yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`bg-surface rounded p-4 flex flex-col justify-between gap-3 border ${
                        addr.isDefault ? 'border-primary' : 'border-outline-variant'
                      }`}
                    >
                      <div className="flex flex-col gap-1.5">
                        <span
                          className={`font-mono text-[11px] font-semibold uppercase ${
                            addr.isDefault ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {addr.isDefault ? 'DEFAULT • ' : ''}
                          {addr.label}
                        </span>
                        <p className="font-title text-[16px] font-semibold text-on-surface">
                          {addr.name}
                        </p>
                        <p className="font-body text-[12px] text-on-surface-variant">
                          {addr.street}, {addr.city}, {addr.state} — {addr.pinCode}
                        </p>
                      </div>

                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="text-left font-mono text-[11px] text-primary uppercase hover:underline cursor-pointer"
                        >
                          Set as Default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* WISHLIST */}
          {accountTab === 'wishlist' && (
            <section className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface border-b border-outline-variant pb-3">
                Saved Wishlist
              </h2>

              {wishlistProducts.length === 0 ? (
                <div className="py-8 text-center flex flex-col items-center gap-3">
                  <Heart className="w-9 h-9 text-primary" />
                  <p className="font-body text-[14px] text-on-surface-variant">
                    No saved favourites yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('shop', { category: 'all' })}
                    className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-5 py-2.5 rounded cursor-pointer"
                  >
                    Explore Shop
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-surface border border-outline-variant rounded p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SmartImage
                          src={p.img}
                          alt={p.name}
                          className="w-16 h-16 rounded object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: p.id })}
                            className="font-title text-[15px] font-semibold text-on-surface hover:text-primary truncate block text-left cursor-pointer"
                          >
                            {p.shortName}
                          </button>
                          <p className="font-mono text-[11px] text-primary tabular-nums">
                            {formatPrice(p.price)} • {p.packSize}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="font-mono text-[10px] text-on-surface-variant hover:text-error uppercase mt-1 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            id: p.id,
                            name: p.name,
                            variant: p.flavour,
                            price: p.price,
                            img: p.img,
                          })
                        }
                        className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-3 py-2 rounded hover:bg-warm-white hover:text-midnight transition-colors shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SETTINGS */}
          {accountTab === 'settings' && (
            <section className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface border-b border-outline-variant pb-3">
                Account Settings
              </h2>

              <label className="flex items-center justify-between p-3 bg-surface border border-outline-variant rounded cursor-pointer">
                <span className="font-body text-[14px] text-on-surface">
                  WhatsApp Order &amp; Drop Alerts
                </span>
                <input
                  type="checkbox"
                  checked={profile.whatsappAlerts}
                  onChange={(e) =>
                    updateProfile({ whatsappAlerts: e.target.checked })
                  }
                  className="rounded-sm bg-surface border-outline-variant text-primary focus:ring-primary accent-[#C7F36B]"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-surface border border-outline-variant rounded cursor-pointer">
                <span className="font-body text-[14px] text-on-surface">
                  Monthly Stack Restock Reminders
                </span>
                <input
                  type="checkbox"
                  checked={profile.restockReminders}
                  onChange={(e) =>
                    updateProfile({ restockReminders: e.target.checked })
                  }
                  className="rounded-sm bg-surface border border-outline-variant text-primary focus:ring-primary accent-[#C7F36B]"
                />
              </label>

              <div className="border-t border-outline-variant pt-4 mt-2">
                <h3 className="font-title text-[15px] font-semibold text-on-surface mb-2">
                  Sign out of your account
                </h3>
                <p className="font-body text-[12px] text-on-surface-variant mb-4">
                  You can sign back in anytime using your registered email and password.
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full bg-red-500/10 border border-red-500/30 text-red-400 font-label text-[12px] font-bold uppercase py-3 rounded hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                >
                  Log Out
                </button>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* LOGIN / SIGN UP MODAL */}
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Account authentication"
          className="fixed inset-0 z-50 bg-surface/90 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeAuthModal();
          }}
        >
          <div className="w-full max-w-md bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface">
                {authMode === 'signup' ? 'Join FUELBITE' : 'Welcome Back'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeAuthModal}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => changeAuthMode('login')}
                className={`flex-1 py-2 rounded font-label text-[12px] font-bold uppercase cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-outline-variant text-on-surface'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => changeAuthMode('signup')}
                className={`flex-1 py-2 rounded font-label text-[12px] font-bold uppercase cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-outline-variant text-on-surface'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
              {authMode === 'signup' && (
                <input
                  type="text"
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Full Name"
                  autoComplete="name"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              )}

              <input
                type="email"
                name="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                autoComplete="email"
                className="w-full bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />

              <input
                type="password"
                name="password"
                required
                minLength={authMode === 'signup' ? 8 : undefined}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password"
                autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                className="w-full bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />

              {authError && (
                <p role="alert" className="text-error text-[12px] font-medium">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-primary text-on-primary font-label text-[14px] font-bold uppercase py-3 rounded mt-1 hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {authLoading
                  ? 'Please Wait...'
                  : authMode === 'signup'
                    ? 'Create Account'
                    : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
