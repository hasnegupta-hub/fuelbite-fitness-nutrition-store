import React, { useMemo, useState } from 'react';
import { Heart, Search, SearchX, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { ProductCategory } from '../types/fuelbite';
import { SmartImage } from '../components/SmartImage';

type PriceRange = 'all' | 'under-800' | '800-1500' | '1500-plus';
type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

const CATEGORY_OPTIONS: Array<{ label: string; value: ProductCategory | 'all' }> = [
  { label: 'All Categories', value: 'all' },
  { label: 'Protein Snacks', value: 'Protein Snacks' },
  { label: 'Protein Supplements', value: 'Protein Supplements' },
  { label: 'Performance Nutrition', value: 'Performance Nutrition' },
  { label: 'Healthy Essentials', value: 'Healthy Essentials' },
];

export const ShopPage: React.FC = () => {
  const {
    shopCategoryFilter,
    setShopCategoryFilter,
    shopSearchQuery,
    setShopSearchQuery,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [priceRange, setPriceRange] = useState<PriceRange>('all');
  const [minProtein, setMinProtein] = useState<number>(0);
  const [diets, setDiets] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>('popular');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleDiet = (diet: string) => {
    setDiets((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  };

  const resetFilters = () => {
    setShopSearchQuery('');
    setShopCategoryFilter('all');
    setPriceRange('all');
    setMinProtein(0);
    setDiets([]);
    setSort('popular');
  };

  const filteredProducts = useMemo(() => {
    const q = shopSearchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.flavour.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (shopCategoryFilter !== 'all' && p.category !== shopCategoryFilter) return false;
      if (priceRange === 'under-800' && p.price >= 800) return false;
      if (priceRange === '800-1500' && (p.price < 800 || p.price > 1500)) return false;
      if (priceRange === '1500-plus' && p.price <= 1500) return false;
      if (minProtein > 0 && p.protein < minProtein) return false;
      if (diets.length > 0 && !diets.every((d) => p.diet.includes(d))) return false;
      return true;
    });

    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') sorted.sort((a, b) => b.newestRank - a.newestRank);
    else if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    else sorted.sort((a, b) => b.reviews - a.reviews);

    return sorted;
  }, [shopSearchQuery, shopCategoryFilter, priceRange, minProtein, diets, sort]);

  const badgeToneClass = (tone: 'primary' | 'secondary' | 'tertiary') => {
    if (tone === 'secondary') return 'bg-secondary text-on-secondary';
    if (tone === 'tertiary') return 'bg-tertiary text-on-tertiary';
    return 'bg-primary text-on-primary';
  };

  return (
    <main id="top" className="min-h-screen">
      {/* Catalogue Header */}
      <section className="bg-surface border-b border-outline-variant py-8 md:py-12">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">
              ALL FUEL • 2026 DROP
            </p>
            <h1 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface text-balance">
              EXPLORE THE FUELBITE COLLECTION.
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <Search
                className="w-[18px] h-[18px] text-outline absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={shopSearchQuery}
                onChange={(e) => setShopSearchQuery(e.target.value)}
                placeholder="Search snacks, whey, creatine..."
                className="w-full bg-surface-container-low border border-outline-variant rounded pl-10 pr-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
              />
            </div>

            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="bg-surface-container-low border border-outline-variant rounded px-4 py-2.5 text-[14px] text-on-surface focus:border-primary focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Sort: Newest</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Mobile Quick Category Chips (faithful to Shop Mobile design) */}
        <div className="lg:hidden max-w-[1360px] mx-auto px-4 mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-surface-container-low border border-outline-variant text-on-surface font-mono text-[11px] font-semibold uppercase"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Filters
          </button>
          {CATEGORY_OPTIONS.map((opt) => {
            const active = shopCategoryFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setShopCategoryFilter(opt.value)}
                className={`shrink-0 px-3.5 py-2 rounded font-mono text-[11px] font-semibold uppercase transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low border border-outline-variant text-on-surface'
                }`}
              >
                {opt.value === 'all' ? 'All' : opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Catalogue Grid */}
      <section className="bg-surface py-8 md:py-12">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Filter Sidebar */}
          <aside
            className={`${
              mobileFiltersOpen ? 'flex' : 'hidden'
            } lg:flex lg:col-span-3 bg-surface-container-low border border-outline-variant rounded-md p-5 flex-col gap-6`}
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="font-mono text-[11px] font-semibold text-primary uppercase hover:underline cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div className="flex flex-col gap-2.5">
              <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                Category
              </h3>
              <div className="flex flex-col gap-2">
                {CATEGORY_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 text-[14px] text-on-surface cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="cat"
                      checked={shopCategoryFilter === opt.value}
                      onChange={() => setShopCategoryFilter(opt.value)}
                      className="bg-surface border-outline-variant text-primary focus:ring-primary accent-[#C7F36B]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter (₹) */}
            <div className="flex flex-col gap-2.5 border-t border-outline-variant pt-4">
              <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                Price (₹)
              </h3>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'All Prices', value: 'all' as PriceRange },
                  { label: 'Under ₹800', value: 'under-800' as PriceRange },
                  { label: '₹800 – ₹1,500', value: '800-1500' as PriceRange },
                  { label: '₹1,500+', value: '1500-plus' as PriceRange },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2.5 text-[14px] text-on-surface cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="price"
                      checked={priceRange === opt.value}
                      onChange={() => setPriceRange(opt.value)}
                      className="bg-surface border-outline-variant text-primary focus:ring-primary accent-[#C7F36B]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Protein Content Filter */}
            <div className="flex flex-col gap-2.5 border-t border-outline-variant pt-4">
              <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                Protein Content
              </h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Any', val: 0 },
                  { label: '15G+', val: 15 },
                  { label: '20G+', val: 20 },
                  { label: '25G+', val: 25 },
                ].map((chip) => {
                  const active = minProtein === chip.val;
                  return (
                    <button
                      key={chip.val}
                      type="button"
                      onClick={() => setMinProtein(chip.val)}
                      className={`px-3 py-1.5 rounded font-mono text-[11px] font-semibold uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface border border-outline-variant text-on-surface hover:border-primary'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dietary Preference */}
            <div className="flex flex-col gap-2.5 border-t border-outline-variant pt-4">
              <h3 className="font-label text-[12px] font-bold uppercase tracking-wider text-on-surface-variant">
                Dietary Preference
              </h3>
              <div className="flex flex-col gap-2">
                {[
                  { label: 'Vegan / Plant-Based', val: 'Vegan' },
                  { label: 'Zero Added Sugar', val: 'Zero Added Sugar' },
                ].map((d) => (
                  <label
                    key={d.val}
                    className="flex items-center gap-2.5 text-[14px] text-on-surface cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={diets.includes(d.val)}
                      onChange={() => toggleDiet(d.val)}
                      className="rounded-sm bg-surface border-outline-variant text-primary focus:ring-primary accent-[#C7F36B]"
                    />
                    <span>{d.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Product Grid */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] font-semibold text-on-surface-variant uppercase tabular-nums">
                Showing {filteredProducts.length} of {PRODUCTS.length} products
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-surface-container-low border border-outline-variant rounded-md p-12 text-center flex flex-col items-center gap-4">
                <SearchX className="w-10 h-10 text-outline" aria-hidden="true" />
                <h3 className="font-headline text-[28px] font-extrabold uppercase text-on-surface">
                  No matching fuel found
                </h3>
                <p className="font-body text-[14px] text-on-surface-variant max-w-md">
                  Try clearing a filter or searching for bars, whey, creatine, or peanut butter.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="bg-primary text-on-primary font-label text-[12px] font-bold uppercase tracking-wider px-5 py-2.5 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-6 items-stretch">
                {filteredProducts.map((p) => {
                  const wished = isWishlisted(p.id);
                  return (
                    <article
                      key={p.id}
                      className="bg-surface border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between transition-colors hover:border-primary h-full"
                    >
                      <div>
                        <div className="relative aspect-square bg-surface-container">
                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: p.id })}
                            className="block w-full h-full cursor-pointer"
                          >
                            <SmartImage
                              src={p.img}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </button>
                          <span
                            className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-sm ${badgeToneClass(
                              p.badgeTone
                            )} font-mono text-[10px] sm:text-[11px] font-semibold uppercase`}
                          >
                            {p.badge}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            aria-label={`Wishlist ${p.name}`}
                            className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded bg-surface/90 border border-outline-variant flex items-center justify-center transition-colors cursor-pointer ${
                              wished
                                ? 'text-secondary border-secondary'
                                : 'text-on-surface hover:border-primary hover:text-primary'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${wished ? 'fill-current' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>

                        <div className="p-3 sm:p-4 flex flex-col gap-1.5 sm:gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] sm:text-[11px] font-semibold text-primary uppercase truncate">
                              {p.macroLabel}
                            </span>
                            <span className="hidden sm:inline font-body text-[12px] text-on-surface-variant tabular-nums shrink-0">
                              {p.rating} ★ ({p.reviews})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate('product', { productId: p.id })}
                            className="text-left font-title text-[14px] sm:text-[16px] font-semibold text-on-surface hover:text-primary transition-colors cursor-pointer"
                          >
                            {p.name}
                          </button>
                          <p className="font-body text-[12px] text-on-surface-variant truncate">
                            {p.flavour}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 sm:p-4 pt-3 border-t border-outline-variant flex items-center justify-between gap-2 sm:gap-3">
                        <span className="font-mono text-[14px] font-medium text-on-surface tabular-nums">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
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
                          className="flex-1 bg-primary text-on-primary font-label text-[11px] sm:text-[12px] font-bold uppercase tracking-wider py-2 sm:py-2.5 px-2.5 sm:px-3 rounded hover:bg-warm-white hover:text-midnight transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Add to Bag
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};
