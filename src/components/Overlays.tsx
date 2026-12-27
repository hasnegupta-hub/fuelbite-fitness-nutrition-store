
import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SmartImage } from './SmartImage';

export const SearchOverlay: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    navigate,
    setShopSearchQuery,
    products,
  } = useStore();

  const [query, setQuery] = useState('');

  // Search products loaded from MongoDB through StoreContext.
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return products.slice(0, 4);

    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.flavour.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [query, products]);

  if (!searchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShopSearchQuery(query);
    navigate('shop', { category: 'all' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
      className="fixed inset-0 z-50 bg-surface/90 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div className="w-full max-w-2xl bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider">
            SEARCH FUELBITE
          </span>

          <button
            type="button"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
            className="text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <Search
            className="w-5 h-5 text-outline absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />

          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search protein bars, whey, creatine, peanut butter..."
            className="w-full bg-surface border border-outline-variant rounded pl-11 pr-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
          />
        </form>

        <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pt-1">
          {matches.length === 0 ? (
            <p className="font-body text-[14px] text-on-surface-variant py-4 text-center">
              No matching fuel found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate('product', { productId: p.id })}
                className="flex items-center justify-between gap-3 p-2.5 rounded bg-surface border border-outline-variant hover:border-primary text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SmartImage
                    src={p.img}
                    alt={p.name}
                    className="w-12 h-12 rounded object-cover shrink-0 border border-outline-variant"
                  />

                  <div className="min-w-0">
                    <p className="font-title text-[14px] font-semibold text-on-surface truncate">
                      {p.name}
                    </p>

                    <p className="font-mono text-[11px] text-on-surface-variant truncate">
                      {p.macroLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[13px] text-primary tabular-nums">
                    ₹{p.price.toLocaleString('en-IN')}
                  </span>

                  <ArrowRight
                    className="w-4 h-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    updateCartQty,
    removeFromCart,
    navigate,
  } = useStore();

  if (!cartOpen) return null;

  const freeShippingThreshold = 999;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);

  const progressPct = Math.min(
    100,
    Math.round((cartSubtotal / freeShippingThreshold) * 100)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Your Fuel Bag"
      className="fixed inset-0 z-50 flex justify-end bg-surface/80 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCartOpen(false);
      }}
    >
      <div className="w-full max-w-md bg-surface-container-low border-l border-outline-variant h-full p-6 flex flex-col justify-between">
        <div className="flex flex-col gap-4 overflow-hidden">
          <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
            <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface">
              Your Fuel Bag
            </h2>

            <button
              type="button"
              aria-label="Close bag"
              onClick={() => setCartOpen(false)}
              className="text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="bg-surface border border-outline-variant rounded p-3 flex flex-col gap-2">
            <p className="font-mono text-[11px] uppercase text-on-surface-variant">
              {remaining === 0 ? (
                <span className="text-primary">
                  Free express shipping unlocked!
                </span>
              ) : (
                <>
                  Add{' '}
                  <span className="text-primary tabular-nums">
                    ₹{remaining}
                  </span>{' '}
                  more for free express shipping
                </>
              )}
            </p>

            <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto pr-1 max-h-[calc(100vh-290px)]">
            {cart.length === 0 ? (
              <div className="py-12 flex flex-col items-center text-center gap-3">
                <ShoppingBag
                  className="w-9 h-9 text-outline"
                  aria-hidden="true"
                />

                <p className="font-body text-[14px] text-on-surface-variant">
                  Your bag is empty. Add a bestseller or build your stack.
                </p>

                <button
                  type="button"
                  onClick={() => navigate('shop', { category: 'all' })}
                  className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase tracking-wider px-5 py-2.5 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
                >
                  Browse Shop
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={`${item.id}-${item.variant}`}
                  className="bg-surface border border-outline-variant rounded p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SmartImage
                      src={item.img}
                      alt={item.name}
                      className="w-14 h-14 rounded object-cover border border-outline-variant shrink-0"
                    />

                    <div className="min-w-0">
                      <p className="font-title text-[14px] font-semibold text-on-surface truncate">
                        {item.name}
                      </p>

                      <p className="font-body text-[12px] text-on-surface-variant truncate">
                        {item.variant}
                      </p>

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            updateCartQty(item.id, item.variant, -1)
                          }
                          className="w-6 h-6 rounded border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary hover:text-primary cursor-pointer"
                        >
                          <Minus
                            className="w-3 h-3"
                            aria-hidden="true"
                          />
                        </button>

                        <span className="font-mono text-[12px] tabular-nums w-5 text-center">
                          {item.qty}
                        </span>

                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() =>
                            updateCartQty(item.id, item.variant, 1)
                          }
                          className="w-6 h-6 rounded border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary hover:text-primary cursor-pointer"
                        >
                          <Plus
                            className="w-3 h-3"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="font-mono text-[14px] text-primary tabular-nums">
                      ₹{(item.price * item.qty).toLocaleString('en-IN')}
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() =>
                        removeFromCart(item.id, item.variant)
                      }
                      className="text-outline hover:text-error p-1 transition-colors cursor-pointer"
                    >
                      <Trash2
                        className="w-4 h-4"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-outline-variant flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-label text-[12px] font-bold uppercase text-on-surface-variant">
              Subtotal
            </span>

            <span className="font-mono text-[15px] font-semibold text-primary tabular-nums">
              ₹{cartSubtotal.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => navigate('checkout')}
            className="w-full bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider py-3.5 rounded hover:bg-warm-white hover:text-midnight transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};
