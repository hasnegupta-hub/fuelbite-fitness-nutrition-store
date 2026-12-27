import React, { useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/fuelbite';
import { SmartImage } from '../components/SmartImage';

interface StackEntry {
  productId: string;
  name: string;
  flavour: string;
  price: number;
  qty: number;
  img: string;
}

const GROUPS: Array<{
  num: string;
  title: string;
  meta: string;
  accent: string;
  category: ProductCategory;
}> = [
  {
    num: '01.',
    title: 'Protein Snacks',
    meta: '15G–20G PROTEIN',
    accent: 'text-primary',
    category: 'Protein Snacks',
  },
  {
    num: '02.',
    title: 'Supplements',
    meta: '24G–25G PROTEIN / SCOOP',
    accent: 'text-secondary',
    category: 'Protein Supplements',
  },
  {
    num: '03.',
    title: 'Performance Nutrition',
    meta: 'STRENGTH & HYDRATION',
    accent: 'text-tertiary',
    category: 'Performance Nutrition',
  },
  {
    num: '04.',
    title: 'Healthy Essentials',
    meta: 'EVERYDAY PANTRY',
    accent: 'text-on-surface',
    category: 'Healthy Essentials',
  },
];

export const BuildStackPage: React.FC = () => {
  const { addToCart, navigate,products } = useStore();

  const [selectedFlavours, setSelectedFlavours] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    products.forEach((p) => {
      init[p.id] = p.flavours[0];
    });
    return init;
  });

  const [stack, setStack] = useState<StackEntry[]>([
    {
      productId: 'rich-choc-whey',
      name: 'Rich Chocolate Whey Protein',
      flavour: 'Double Dutch Cocoa',
      price: 2499,
      qty: 1,
     img: products.find((p) => p.id === 'rich-choc-whey')?.img ?? '',
    },
    {
      productId: 'choco-crunch-bar',
      name: 'Choco Crunch Protein Bar',
      flavour: 'Belgian Dark Cocoa',
      price: 749,
      qty: 1,
      img: products.find((p) => p.id === 'choco-crunch-bar')?.img ?? '',
    },
  ]);

  const [addedBanner, setAddedBanner] = useState(false);

  const addToStack = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const flavour = selectedFlavours[productId] || product.flavours[0];
    setAddedBanner(false);
    setStack((prev) => {
      const existing = prev.find((i) => i.productId === productId && i.flavour === flavour);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId && i.flavour === flavour ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          flavour,
          price: product.price,
          qty: 1,
          img: product.img,
        },
      ];
    });
  };

  const changeQty = (idx: number, delta: number) => {
    setAddedBanner(false);
    setStack((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (idx: number) => {
    setAddedBanner(false);
    setStack((prev) => prev.filter((_, i) => i !== idx));
  };

  const totalItems = stack.reduce((s, i) => s + i.qty, 0);
  const originalTotal = stack.reduce((s, i) => s + i.price * i.qty, 0);
  const hasDiscount = totalItems >= 3;
  const savings = hasDiscount ? Math.round(originalTotal * 0.15) : 0;
  const finalPrice = originalTotal - savings;
  const progressPct = Math.min(100, Math.round((totalItems / 3) * 100));

  const commitStackToBag = () => {
    if (stack.length === 0) return;
    stack.forEach((item, idx) => {
      const unitPrice = hasDiscount ? Math.round(item.price * 0.85) : item.price;
      addToCart(
        {
          id: `${item.productId}-stack`,
          name: item.name,
          variant: hasDiscount ? `${item.flavour} • Stack (-15%)` : item.flavour,
          price: unitPrice,
          img: item.img,
        },
        item.qty,
        idx === stack.length - 1
      );
    });
    setAddedBanner(true);
  };

  return (
    <main id="top" className="min-h-screen">
      {/* Page Header */}
      <section className="bg-surface border-b border-outline-variant py-10 md:py-12">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-1 rounded-sm bg-tertiary text-on-tertiary font-mono text-[11px] font-semibold uppercase mb-3">
              CUSTOM BUNDLE BUILDER • 15% OFF 3+ ITEMS
            </span>
            <h1 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface text-balance">
              CREATE YOUR OWN FUEL STACK.
            </h1>
          </div>
          <p className="font-body text-[14px] text-on-surface-variant max-w-md">
            Pick products from any category, choose your flavours, and unlock instant stack savings.
          </p>
        </div>
      </section>

      {/* Split Layout */}
      <section className="bg-surface py-10 md:py-12">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: 4 Grouped Categories */}
          <div className="lg:col-span-8 flex flex-col gap-10">
            {GROUPS.map((grp) => {
              const groupProducts = products.filter((p) => p.category === grp.category);
              return (
                <div key={grp.title} className="flex flex-col gap-4">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-3">
                    <h2 className={`font-headline text-[24px] sm:text-[28px] font-extrabold uppercase ${grp.accent}`}>
                      {grp.num} {grp.title}
                    </h2>
                    <span className="font-mono text-[11px] font-semibold text-on-surface-variant uppercase">
                      {grp.meta}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                    {groupProducts.map((p) => (
                      <article
                        key={p.id}
                        className="bg-surface-container-low border border-outline-variant rounded-md p-4 flex flex-col justify-between gap-4"
                      >
                        <div className="flex gap-4">
                          <SmartImage
                            src={p.img}
                            alt={p.name}
                            className="w-20 h-20 rounded object-cover border border-outline-variant shrink-0"
                          />
                          <div className="flex flex-col gap-1 min-w-0 flex-1">
                            <h3 className="font-title text-[16px] font-semibold text-on-surface truncate">
                              {p.name}
                            </h3>
                            <span className="font-mono text-[14px] text-primary tabular-nums">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                            <select
                              aria-label={`Select flavour for ${p.name}`}
                              value={selectedFlavours[p.id] || p.flavours[0]}
                              onChange={(e) =>
                                setSelectedFlavours((prev) => ({
                                  ...prev,
                                  [p.id]: e.target.value,
                                }))
                              }
                              className="mt-1 bg-surface border border-outline-variant rounded px-2.5 py-1.5 text-[12px] text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
                            >
                              {p.flavours.map((flv) => (
                                <option key={flv} value={flv}>
                                  {flv}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => addToStack(p.id)}
                          className="w-full bg-surface border border-outline-variant text-on-surface hover:border-primary hover:text-primary font-label text-[12px] font-bold uppercase py-2 rounded transition-colors cursor-pointer"
                        >
                          + Add to Stack
                        </button>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT: Sticky Live Bundle Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-6">
            <div className="border-b border-outline-variant pb-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-[28px] font-extrabold uppercase text-on-surface">
                  Your Stack
                </h2>
                <span className="font-mono text-[11px] font-semibold text-primary uppercase tabular-nums">
                  {totalItems} {totalItems === 1 ? 'ITEM' : 'ITEMS'}
                </span>
              </div>
              <p className="font-body text-[12px] text-on-surface-variant">
                {hasDiscount
                  ? '15% Bundle Discount unlocked!'
                  : `Add ${3 - totalItems} more item${
                      3 - totalItems === 1 ? '' : 's'
                    } to unlock 15% Bundle Discount.`}
              </p>
              <div className="w-full h-2 bg-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
              {stack.length === 0 ? (
                <p className="font-body text-[13px] text-on-surface-variant">
                  Your stack is empty. Pick any product on the left.
                </p>
              ) : (
                stack.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.flavour}`}
                    className="bg-surface border border-outline-variant rounded p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-[14px] font-semibold text-on-surface truncate">
                        {item.name}
                      </p>
                      <p className="font-body text-[12px] text-on-surface-variant truncate">
                        {item.flavour}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => changeQty(idx, -1)}
                        className="w-7 h-7 rounded border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="font-mono text-[12px] tabular-nums w-5 text-center">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => changeQty(idx, 1)}
                        className="w-7 h-7 rounded border border-outline-variant text-on-surface hover:border-primary flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(idx)}
                        className="text-outline hover:text-error ml-1 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-outline-variant pt-4 flex flex-col gap-2.5">
              <div className="flex justify-between font-body text-[14px] text-on-surface-variant">
                <span>Original Total</span>
                <span className="font-mono tabular-nums">
                  ₹{originalTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between font-body text-[14px] text-secondary">
                <span>Bundle Savings (15%)</span>
                <span className="font-mono tabular-nums">
                  {hasDiscount ? `-₹${savings.toLocaleString('en-IN')}` : '₹0'}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-outline-variant">
                <span className="font-label text-[14px] font-bold uppercase text-on-surface">
                  Final Stack Price
                </span>
                <span className="font-display text-[34px] font-extrabold text-primary tabular-nums">
                  ₹{finalPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={stack.length === 0}
              onClick={commitStackToBag}
              className="w-full bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider py-3.5 rounded hover:bg-warm-white hover:text-midnight transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Add Stack to Bag
            </button>

            {addedBanner && (
              <div className="flex flex-col items-center gap-2">
                <p className="font-mono text-[11px] font-semibold text-primary uppercase text-center">
                  Stack added to your bag. Ready for checkout.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('checkout')}
                  className="font-label text-[12px] font-bold uppercase text-secondary hover:underline cursor-pointer"
                >
                  Go to Checkout →
                </button>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
};
