
import React, { useEffect, useState } from 'react';
import { CheckCircle2, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SmartImage } from '../components/SmartImage';

export const ProductDetailsPage: React.FC = () => {
  const {
    selectedProductId,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    products,
    productsLoading,
  } = useStore();

  // Find the selected product from MongoDB products.
  const product =
    products.find((p) => p.id === selectedProductId) ??
    products[2] ??
    products[0];

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedFlavour, setSelectedFlavour] = useState(
    product?.flavours?.[0] ?? ''
  );
  const [qty, setQty] = useState(1);

  // Reset selections whenever the selected product changes.
  useEffect(() => {
    if (!product) return;

    setActiveImgIdx(0);
    setSelectedFlavour(product.flavours?.[0] ?? '');
    setQty(1);
  }, [product?.id]);

  // Handle loading and empty product states safely.
  if (!product) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-surface px-4">
        <div className="text-center flex flex-col items-center gap-4">
          <h2 className="font-display text-3xl font-extrabold uppercase text-on-surface">
            {productsLoading ? 'LOADING PRODUCT...' : 'PRODUCT NOT FOUND'}
          </h2>

          <p className="font-body text-sm text-on-surface-variant">
            {productsLoading
              ? 'Finding your fuel...'
              : 'This product is currently unavailable.'}
          </p>

          {!productsLoading && (
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'all' })}
              className="bg-primary text-on-primary px-6 py-3 rounded font-label font-bold uppercase text-sm"
            >
              Browse Products
            </button>
          )}
        </div>
      </main>
    );
  }

  const wished = isWishlisted(product.id);

  const savePct = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  const related = products
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const handleAdd = (goCheckout = false) => {
    addToCart(
      {
        id: product.id,
        name: product.name,
        variant: `${selectedFlavour} • ${product.packSize}`,
        price: product.price,
        img: product.img,
      },
      qty,
      !goCheckout
    );

    if (goCheckout) {
      navigate('checkout');
    }
  };

  return (
    <main className="min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-surface border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-3 flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold text-on-surface-variant uppercase">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hover:text-primary cursor-pointer"
          >
            Home
          </button>

          <span aria-hidden="true">/</span>

          <button
            type="button"
            onClick={() => navigate('shop', { category: product.category })}
            className="hover:text-primary cursor-pointer"
          >
            {product.category}
          </button>

          <span aria-hidden="true">/</span>

          <span className="text-primary">{product.name}</span>
        </div>
      </div>

      {/* Main Product Hero */}
      <section className="bg-surface py-10 md:py-14 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* LEFT: Image Gallery */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="aspect-square bg-surface-container-low border border-outline-variant rounded-md overflow-hidden">
              <SmartImage
                src={product.gallery[activeImgIdx] || product.img}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>


          </div>

          {/* RIGHT: Product Info */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-sm bg-secondary text-on-secondary font-mono text-[11px] font-semibold uppercase">
                  {product.badge}
                </span>

                <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                  {product.macroLabel}
                </span>
              </div>

              <h1 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface text-balance">
                {product.name}
              </h1>

              <div className="flex items-center gap-3">
                <span className="font-mono text-[12px] font-bold text-primary tabular-nums">
                  ★★★★★ {product.rating}
                </span>

                <a
                  href="#reviews"
                  className="font-body text-[12px] text-on-surface-variant underline hover:text-primary tabular-nums"
                >
                  {product.reviews} verified reviews
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-y border-outline-variant py-4">
              <span className="font-display text-[40px] leading-none font-extrabold text-on-surface tabular-nums">
                ₹{product.price.toLocaleString('en-IN')}
              </span>

              {product.compareAtPrice && (
                <>
                  <span className="font-mono text-[14px] text-outline line-through tabular-nums">
                    ₹{product.compareAtPrice.toLocaleString('en-IN')}
                  </span>

                  <span className="px-2 py-0.5 rounded-sm bg-primary text-on-primary font-mono text-[11px] font-semibold uppercase">
                    SAVE {savePct}%
                  </span>
                </>
              )}

              <span className="font-body text-[12px] text-on-surface-variant ml-auto">
                Incl. of all taxes
              </span>
            </div>

            <p className="font-body text-[14px] leading-[22px] text-on-surface-variant text-pretty">
              {product.description}
            </p>

            {/* Flavour Selector */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface">
                  Flavour: <strong className="text-primary">{selectedFlavour}</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.flavours.map((flv) => {
                  const active = flv === selectedFlavour;

                  return (
                    <button
                      key={flv}
                      type="button"
                      onClick={() => setSelectedFlavour(flv)}
                      className={`px-4 py-2 rounded font-label text-[12px] font-bold uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      {flv}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock & Quantity */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-primary font-mono text-[11px] font-semibold uppercase">
                <CheckCircle2 className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>In Stock • Ships in 24 hrs across India</span>
              </div>

              <div className="inline-flex items-center border border-outline-variant rounded bg-surface-container-low">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>

                <span className="w-10 text-center font-mono text-[14px] text-on-surface tabular-nums">
                  {qty}
                </span>

                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="flex-1 bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider py-3.5 px-6 rounded hover:bg-warm-white hover:text-midnight transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
                <span>Add to Bag</span>
              </button>

              <button
                type="button"
                onClick={() => handleAdd(true)}
                className="flex-1 bg-secondary text-on-secondary font-label text-[14px] font-bold uppercase tracking-wider py-3.5 px-6 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
              >
                Buy Now
              </button>

              <button
                type="button"
                aria-label="Save to wishlist"
                onClick={() => toggleWishlist(product.id)}
                className={`w-12 h-12 rounded bg-surface-container-low border flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  wished
                    ? 'border-secondary text-secondary'
                    : 'border-outline-variant text-on-surface hover:border-primary hover:text-primary'
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${wished ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Overview & Nutrition */}
      <section className="bg-light-surface text-on-light-surface py-14 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">

          <div className="lg:col-span-7 flex flex-col gap-8">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider mb-2">
                TRANSPARENT LABEL
              </p>

              <h2 className="font-display text-[28px] md:text-[40px] font-extrabold uppercase">
                PRODUCT OVERVIEW &amp; INGREDIENTS
              </h2>
            </div>

            <div className="flex flex-col gap-6">
              <div className="bg-surface text-on-surface p-6 rounded-md border border-outline-variant">
                <h3 className="font-headline text-[22px] font-bold uppercase text-primary mb-2">
                  Ingredients
                </h3>

                <p className="font-body text-[14px] text-on-surface-variant">
                  {product.ingredients}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface text-on-surface p-5 rounded-md border border-outline-variant">
                  <h3 className="font-headline text-[22px] font-bold uppercase text-secondary mb-2">
                    Usage Instructions
                  </h3>

                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    {product.usage}
                  </p>
                </div>

                <div className="bg-surface text-on-surface p-5 rounded-md border border-outline-variant">
                  <h3 className="font-headline text-[22px] font-bold uppercase text-tertiary mb-2">
                    Allergen Information
                  </h3>

                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    {product.allergens}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Nutrition Facts */}
          <div className="lg:col-span-5 bg-surface text-on-surface rounded-md border border-outline-variant p-6 flex flex-col gap-4">
            <div className="border-b-2 border-primary pb-3">
              <h3 className="font-display text-[28px] font-extrabold uppercase">
                Nutrition Facts
              </h3>

              <p className="font-mono text-[11px] text-on-surface-variant uppercase">
                {product.servingSummary}
              </p>
            </div>

            <div className="divide-y divide-outline-variant font-body text-[14px]">
              {product.nutritionFacts.map((row) => (
                <div key={row.label} className="py-2.5 flex justify-between">
                  <span
                    className={`${
                      row.indent
                        ? 'text-on-surface-variant pl-4'
                        : row.accent === 'primary'
                        ? 'font-semibold'
                        : ''
                    }`}
                  >
                    {row.label}
                  </span>

                  <span
                    className={`font-mono tabular-nums ${
                      row.accent === 'primary'
                        ? 'text-primary'
                        : row.accent === 'tertiary'
                        ? 'text-tertiary'
                        : row.accent === 'muted'
                        ? 'text-on-surface-variant'
                        : ''
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section id="reviews" className="bg-surface py-14 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">
                VERIFIED REVIEWS
              </p>

              <h2 className="font-display text-[28px] md:text-[40px] font-extrabold uppercase text-on-surface">
                WHAT LIFTERS SAY
              </h2>
            </div>

            <span className="font-mono text-[14px] text-primary tabular-nums">
              {product.rating} ★ Average ({product.reviews})
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {product.customerReviews.map((rev, idx) => (
              <article
                key={idx}
                className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <span className="font-mono text-[11px] font-semibold text-primary tabular-nums">
                    ★★★★★ {rev.rating}
                  </span>

                  <p className="font-body text-[14px] text-on-surface">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <p className="font-body text-[12px] text-on-surface-variant border-t border-outline-variant pt-3">
                  {rev.author} • {rev.city}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Related Products */}
      <section className="bg-surface-container-low py-14">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-[28px] md:text-[40px] font-extrabold uppercase text-on-surface">
              PAIR IT WITH
            </h2>

            <button
              type="button"
              onClick={() => navigate('shop', { category: 'all' })}
              className="font-label text-[12px] font-bold uppercase text-primary hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-stretch">
            {related.map((rel) => (
              <article
                key={rel.id}
                className="bg-surface border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between hover:border-primary transition-colors"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: rel.id })}
                  className="block w-full cursor-pointer"
                >
                  <SmartImage
                    src={rel.img}
                    alt={rel.name}
                    className="w-full aspect-square object-cover"
                  />
                </button>

                <div className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => navigate('product', { productId: rel.id })}
                      className="font-title text-[16px] font-semibold text-on-surface hover:text-primary text-left cursor-pointer"
                    >
                      {rel.shortName}
                    </button>

                    <p className="font-mono text-[11px] text-primary tabular-nums">
                      ₹{rel.price.toLocaleString('en-IN')} • {rel.packSize}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: rel.id,
                        name: rel.name,
                        variant: rel.flavour,
                        price: rel.price,
                        img: rel.img,
                      })
                    }
                    className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase px-3.5 py-2 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
