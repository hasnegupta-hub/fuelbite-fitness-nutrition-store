import React, { useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Lock,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const {
    view,
    navigate,
    shopCategoryFilter,
    cartCount,
    wishlistIds,
    setCartOpen,
    setSearchOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCheckout = view === 'checkout';

  const handleNav = (
    targetView: Parameters<typeof navigate>[0],
    opts?: Parameters<typeof navigate>[1]
  ) => {
    setMobileMenuOpen(false);
    navigate(targetView, opts);
  };

  if (isCheckout) {
    return (
      <>
        <div className="bg-primary text-on-primary py-2 px-4 text-center">
          <p className="font-label text-[11px] sm:text-[12px] font-bold uppercase tracking-wider">
            FREE EXPRESS SHIPPING ON ORDERS ABOVE ₹999 • CODE: FUEL15 FOR 15% OFF
          </p>
        </div>

        <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-4 md:px-10 h-14 md:h-20 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => handleNav('shop')}
              className="inline-flex items-center gap-2 font-label text-[12px] font-bold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Shop</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded bg-primary text-on-primary">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
              </span>
              <span className="font-display text-[22px] sm:text-[28px] font-extrabold uppercase tracking-tight text-on-surface">
                FUELBITE
              </span>
            </button>

            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-primary uppercase whitespace-nowrap shrink-0">
              <Lock className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="hidden sm:inline">256-Bit Secure Checkout</span>
            </div>
          </div>
        </header>
      </>
    );
  }

  const isShopAllActive = view === 'shop' && shopCategoryFilter === 'all';
  const isSnacksActive = view === 'shop' && shopCategoryFilter === 'Protein Snacks';
  const isSupplementsActive = view === 'shop' && shopCategoryFilter === 'Protein Supplements';

  const navLinkClass = (active: boolean) =>
    `font-label text-[12px] font-bold uppercase tracking-wider pb-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
      active
        ? 'text-primary border-b-2 border-primary'
        : 'text-on-surface hover:text-primary border-b-2 border-transparent'
    }`;

  return (
    <>
      <div className="bg-primary text-on-primary py-1.5 sm:py-2 px-4 text-center">
        <p className="font-label text-[11px] sm:text-[12px] font-bold uppercase tracking-wider">
          YOUR FITNESS JOURNEY JUST GOT BETTER. DISCOVER FUELBITE.
        </p>
      </div>

      <header className="sticky top-0 z-40 bg-surface border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 h-14 md:h-20 flex items-center justify-between gap-4">
          {/* Left: Mobile Hamburger + Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-2 group cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded bg-primary text-on-primary">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-current" aria-hidden="true" />
              </span>
              <span className="font-display text-[22px] sm:text-[28px] font-extrabold uppercase tracking-tight text-on-surface group-hover:text-primary transition-colors">
                FUELBITE
              </span>
            </button>
          </div>

          {/* Center: Primary Navigation */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className={navLinkClass(view === 'home')}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('shop', { category: 'all' })}
              className={navLinkClass(isShopAllActive || view === 'product')}
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => handleNav('shop', { category: 'Protein Snacks' })}
              className={navLinkClass(isSnacksActive)}
            >
              Protein Snacks
            </button>
            <button
              type="button"
              onClick={() => handleNav('shop', { category: 'Protein Supplements' })}
              className={navLinkClass(isSupplementsActive)}
            >
              Supplements
            </button>
            <button
              type="button"
              onClick={() => handleNav('stack')}
              className={navLinkClass(view === 'stack')}
            >
              Build Your Stack
            </button>
            <button
              type="button"
              onClick={() => handleNav('about')}
              className={navLinkClass(view === 'about')}
            >
              About Us
            </button>
          </nav>

          {/* Right: Utility Actions */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <button
              type="button"
              aria-label="Search products"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Wishlist"
              onClick={() => handleNav('account', { accountTab: 'wishlist' })}
              className="hidden sm:inline-flex relative items-center justify-center w-10 h-10 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-secondary text-on-secondary font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              aria-label="Account"
              onClick={() => handleNav('account', { accountTab: 'orders' })}
              className={`hidden sm:inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-low border transition-colors cursor-pointer ${
                view === 'account'
                  ? 'border-primary text-primary'
                  : 'border-outline-variant text-on-surface hover:border-primary hover:text-primary'
              }`}
            >
              <User className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Shopping Bag"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 h-10 px-3 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-on-primary font-mono text-[11px] font-semibold tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-surface-container-low border-t border-outline-variant px-4 py-4">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  view === 'home' ? 'text-primary' : 'text-on-surface'
                }`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNav('shop', { category: 'all' })}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  isShopAllActive ? 'text-primary' : 'text-on-surface'
                }`}
              >
                Shop All
              </button>
              <button
                type="button"
                onClick={() => handleNav('shop', { category: 'Protein Snacks' })}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  isSnacksActive ? 'text-primary' : 'text-on-surface'
                }`}
              >
                Protein Snacks
              </button>
              <button
                type="button"
                onClick={() => handleNav('shop', { category: 'Protein Supplements' })}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  isSupplementsActive ? 'text-primary' : 'text-on-surface'
                }`}
              >
                Supplements
              </button>
              <button
                type="button"
                onClick={() => handleNav('stack')}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  view === 'stack' ? 'text-primary' : 'text-on-surface'
                }`}
              >
                Build Your Stack
              </button>
              <button
                type="button"
                onClick={() => handleNav('account', { accountTab: 'orders' })}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  view === 'account' ? 'text-primary' : 'text-on-surface'
                }`}
              >
                Account
              </button>
              <button
                type="button"
                onClick={() => handleNav('about')}
                className={`text-left font-label text-[12px] font-bold uppercase tracking-wider py-1 ${
                  view === 'about' ? 'text-primary' : 'text-on-surface'
                }`}
              >
                About Us
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
};
