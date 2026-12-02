import React, { useState } from 'react';
import { BadgeCheck, Heart, MapPin, Settings, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { AccountTab } from '../types/fuelbite';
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
    loginOrSignup,
  } = useStore();

  const [nameInput, setNameInput] = useState(profile.name);
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [emailInput, setEmailInput] = useState(profile.email);
  const [profileSaved, setProfileSaved] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('GYM / WORK');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('Karnataka');
  const [newPin, setNewPin] = useState('');

  const activeOrder = orders[0];
  const pastOrders = orders.slice(1);
  const wishlistProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  const tabs: Array<{ id: AccountTab; label: string; icon: React.ReactNode }> = [
    { id: 'orders', label: 'Orders & Tracking', icon: <Truck className="w-[18px] h-[18px]" /> },
    { id: 'profile', label: 'Profile', icon: <BadgeCheck className="w-[18px] h-[18px]" /> },
    { id: 'addresses', label: 'Saved Addresses', icon: <MapPin className="w-[18px] h-[18px]" /> },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart className="w-[18px] h-[18px]" /> },
    { id: 'settings', label: 'Account Settings', icon: <Settings className="w-[18px] h-[18px]" /> },
  ];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name: nameInput, phone: phoneInput, email: emailInput });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet.trim() || !newCity.trim()) return;
    addAddress({
      label: newLabel.toUpperCase(),
      name: profile.name,
      street: newStreet,
      city: newCity,
      state: newState,
      pinCode: newPin,
      isDefault: false,
    });
    setNewStreet('');
    setNewCity('');
    setNewPin('');
    setShowAddAddress(false);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginOrSignup(authMode === 'signup' ? authName : profile.name, authEmail);
    setAuthModalOpen(false);
  };

  const orderSteps = (status: string) => {
    const rank =
      status === 'Delivered' ? 4 : status === 'In Transit' ? 3 : status === 'Packed' ? 2 : 1;
    return [
      { num: '01. CONFIRMED', sub: activeOrder.date, state: rank >= 1 ? 'done' : 'pending' },
      {
        num: '02. PACKED',
        sub: rank >= 2 ? 'Bengaluru Hub' : 'Preparing',
        state: rank >= 2 ? 'done' : 'pending',
      },
      {
        num: '03. IN TRANSIT',
        sub: rank >= 3 ? 'Arriving Tomorrow' : 'Awaiting dispatch',
        state: rank === 3 ? 'active' : rank > 3 ? 'done' : 'pending',
      },
      {
        num: '04. DELIVERED',
        sub: rank >= 4 ? 'Completed' : 'Pending',
        state: rank >= 4 ? 'done' : 'pending',
      },
    ];
  };

  return (
    <main id="top" className="min-h-screen py-10 md:py-12">
      <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT: Account Sidebar */}
        <aside className="lg:col-span-3 bg-surface-container-low border border-outline-variant rounded-md p-5 flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3 border-b border-outline-variant pb-4">
            <div className="flex items-center gap-3 min-w-0">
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
            onClick={() => setAuthModalOpen(true)}
            className="w-full py-2.5 px-3 rounded bg-surface border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-mono text-[11px] font-semibold uppercase transition-colors cursor-pointer"
          >
            Switch Account / Sign Up
          </button>
        </aside>

        {/* RIGHT: Active Panel */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          {/* TAB 1: Orders & Tracking */}
          {accountTab === 'orders' && (
            <section className="flex flex-col gap-6">
              {activeOrder && (
                <div className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant pb-4">
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                        ACTIVE ORDER • #{activeOrder.id}
                      </span>
                      <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface mt-1">
                        {activeOrder.status} — {activeOrder.city}
                      </h2>
                    </div>
                    <span className="font-mono text-[14px] text-on-surface tabular-nums">
                      ₹{activeOrder.total.toLocaleString('en-IN')} • {activeOrder.paymentMethod}
                    </span>
                  </div>

                  {/* 4-Step Tracking Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {orderSteps(activeOrder.status).map((step) => (
                      <div
                        key={step.num}
                        className={`p-3 rounded bg-surface border ${
                          step.state === 'done'
                            ? 'border-primary'
                            : step.state === 'active'
                            ? 'border-secondary'
                            : 'border-outline-variant'
                        }`}
                      >
                        <p
                          className={`font-mono text-[11px] font-semibold uppercase ${
                            step.state === 'done'
                              ? 'text-primary'
                              : step.state === 'active'
                              ? 'text-secondary'
                              : 'text-on-surface-variant'
                          }`}
                        >
                          {step.num}
                        </p>
                        <p
                          className={`font-body text-[12px] mt-1 ${
                            step.state === 'pending'
                              ? 'text-on-surface-variant'
                              : 'text-on-surface'
                          }`}
                        >
                          {step.sub}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4">
                <h3 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                  Past Orders
                </h3>
                {pastOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-surface border border-outline-variant rounded p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-[11px] text-on-surface-variant uppercase">
                        #{ord.id} • {ord.status} {ord.date}
                      </p>
                      <p className="font-title text-[16px] font-semibold text-on-surface mt-1">
                        {ord.itemsSummary}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-[14px] text-primary tabular-nums">
                        ₹{ord.total.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          ord.items.forEach((it, idx) =>
                            addToCart(
                              {
                                id: it.id,
                                name: it.name,
                                variant: it.variant,
                                price: it.price,
                                img: it.img,
                              },
                              it.qty,
                              idx === ord.items.length - 1
                            )
                          );
                        }}
                        className="border border-outline-variant hover:border-primary text-on-surface font-label text-[12px] font-bold uppercase px-4 py-2 rounded transition-colors cursor-pointer"
                      >
                        Reorder
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 2: Profile */}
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

          {/* TAB 3: Saved Addresses */}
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
            </section>
          )}

          {/* TAB 4: Wishlist */}
          {accountTab === 'wishlist' && (
            <section className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4">
              <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface border-b border-outline-variant pb-3">
                Saved Wishlist
              </h2>
              {wishlistProducts.length === 0 ? (
                <div className="py-8 text-center flex flex-col items-center gap-3">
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
                            ₹{p.price.toLocaleString('en-IN')} • {p.packSize}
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

          {/* TAB 5: Settings */}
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
                  onChange={(e) => updateProfile({ whatsappAlerts: e.target.checked })}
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
                  onChange={(e) => updateProfile({ restockReminders: e.target.checked })}
                  className="rounded-sm bg-surface border-outline-variant text-primary focus:ring-primary accent-[#C7F36B]"
                />
              </label>
            </section>
          )}
        </div>
      </div>

      {/* Login / Sign Up Modal */}
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Account authentication"
          className="fixed inset-0 z-50 bg-surface/90 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAuthModalOpen(false);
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
                onClick={() => setAuthModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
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
                onClick={() => setAuthMode('signup')}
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
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                />
              )}
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email address"
                className="w-full bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />
              <input
                type="password"
                required
                placeholder="Password"
                className="w-full bg-surface border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />
              <button
                type="submit"
                className="w-full bg-primary text-on-primary font-label text-[14px] font-bold uppercase py-3 rounded mt-1 hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
              >
                {authMode === 'signup' ? 'Create Account' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
