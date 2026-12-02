import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  Clock,
  Dumbbell,
  Heart,
  SlidersHorizontal,
  Utensils,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  CATEGORIES,
  COMMUNITY_REVIEWS,
  CURATED_STACKS,
  IMAGES,
  MACRO_EXPLORER_DATA,
  PRODUCTS,
} from '../data/products';
import { SmartImage } from '../components/SmartImage';

type MacroKey = keyof typeof MACRO_EXPLORER_DATA;

export const HomePage: React.FC = () => {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [macroKey, setMacroKey] = useState<MacroKey>('whey');
  const [reviewStartIdx, setReviewStartIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const bestsellers = PRODUCTS.slice(0, 4);
  const activeMacro = MACRO_EXPLORER_DATA[macroKey];

  const visibleReviews = [0, 1, 2].map(
    (offset) => COMMUNITY_REVIEWS[(reviewStartIdx + offset) % COMMUNITY_REVIEWS.length]
  );

  const handleShiftReviews = (delta: number) => {
    setReviewStartIdx(
      (prev) => (prev + delta + COMMUNITY_REVIEWS.length) % COMMUNITY_REVIEWS.length
    );
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterDone(true);
    setNewsletterEmail('');
  };

  const badgeToneClass = (tone: 'primary' | 'secondary' | 'tertiary') => {
    if (tone === 'secondary') return 'bg-secondary text-on-secondary';
    if (tone === 'tertiary') return 'bg-tertiary text-on-tertiary';
    return 'bg-primary text-on-primary';
  };

  const accentBorderHover = (accent: 'primary' | 'secondary' | 'tertiary') => {
    if (accent === 'secondary') return 'hover:border-secondary';
    if (accent === 'tertiary') return 'hover:border-tertiary';
    return 'hover:border-primary';
  };

  const accentTextColor = (accent: 'primary' | 'secondary' | 'tertiary') => {
    if (accent === 'secondary') return 'text-secondary';
    if (accent === 'tertiary') return 'text-tertiary';
    return 'text-primary';
  };

  return (
    <main id="top">
      {/* SECTION 1: HERO */}
      <section className="relative bg-surface border-b border-outline-variant overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 py-10 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col items-start gap-6 z-10 order-2 lg:order-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-surface-container border border-outline-variant text-primary uppercase tracking-wider">
              <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[11px] font-semibold">
                MADE FOR INDIAN GRIND • LAB TESTED
              </span>
            </span>

            <h1 className="font-display text-[38px] leading-[40px] sm:text-[54px] sm:leading-[56px] md:text-[72px] md:leading-[72px] font-black tracking-tight uppercase text-on-surface text-balance">
              FUEL YOUR CRAVINGS. <span className="text-primary">POWER YOUR PROGRESS.</span>
            </h1>

            <p className="font-body text-[15px] md:text-[16px] leading-[24px] text-on-surface-variant max-w-prose text-pretty">
              Bold flavours. Protein-packed favourites. Everyday nutrition made for your grind.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'all' })}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider px-7 py-3.5 rounded transition-colors hover:bg-warm-white hover:text-midnight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>SHOP NOW</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => navigate('stack')}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-transparent text-on-surface border border-outline-variant font-label text-[14px] font-bold uppercase tracking-wider px-7 py-3.5 rounded transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>BUILD YOUR STACK</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 border-t border-outline-variant w-full max-w-lg">
              <div>
                <p className="font-display text-[24px] sm:text-[28px] font-extrabold text-primary tabular-nums">
                  20–25G
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  Protein per serving
                </p>
              </div>
              <div>
                <p className="font-display text-[24px] sm:text-[28px] font-extrabold text-on-surface tabular-nums">
                  0G
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  Added refined sugar
                </p>
              </div>
              <div>
                <p className="font-display text-[24px] sm:text-[28px] font-extrabold text-secondary tabular-nums">
                  100%
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  Macro transparency
                </p>
              </div>
            </div>
          </div>

          {/* Right Visual */}
          <div className="lg:col-span-6 relative order-1 lg:order-2">
            <div className="relative rounded-md overflow-hidden border border-outline-variant bg-surface-container-low">
              <SmartImage
                src={IMAGES.heroLineup}
                alt="FUELBITE protein bars, whey protein tub, brownie, and matte black shaker bottle"
                className="w-full aspect-[16/10] object-cover"
              />
              <div className="sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-surface/95 border-t sm:border border-outline-variant sm:rounded p-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-primary uppercase">
                    DROP 01 • THE FULL LINEUP
                  </p>
                  <p className="font-title text-[15px] sm:text-[16px] font-semibold text-on-surface">
                    Snacks, Whey, Creatine &amp; Hydration
                  </p>
                </div>
                <span className="font-mono text-[14px] font-medium text-on-surface tabular-nums whitespace-nowrap shrink-0">
                  From ₹449
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CATEGORY DISCOVERY */}
      <section id="categories" className="bg-surface py-12 md:py-16 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">
                CATEGORIES
              </p>
              <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface">
                FIND YOUR FUEL.
              </h2>
            </div>
            <p className="font-body text-[14px] text-on-surface-variant max-w-md">
              Six targeted fuel families built for pre-workout, post-lift recovery, and late-night
              cravings.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 items-stretch">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('shop', { category: cat.targetCategory })}
                className={`group bg-surface-container-low border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between transition-colors ${accentBorderHover(
                  cat.accent
                )} h-full text-left cursor-pointer`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-container">
                  <SmartImage
                    src={cat.img}
                    alt={`FUELBITE ${cat.title}`}
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5 sm:p-5 flex items-center justify-between gap-3 w-full">
                  <div className="min-w-0">
                    <span
                      className={`block font-mono text-[10px] sm:text-[11px] font-semibold uppercase ${accentTextColor(
                        cat.accent
                      )} truncate`}
                    >
                      {cat.kicker}
                    </span>
                    <h3 className="font-headline text-[18px] sm:text-[22px] font-bold uppercase text-on-surface mt-1 truncate">
                      {cat.title}
                    </h3>
                  </div>
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 font-label text-[12px] font-bold uppercase ${accentTextColor(
                      cat.accent
                    )} shrink-0`}
                  >
                    Explore <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: BESTSELLERS */}
      <section
        id="bestsellers"
        className="bg-surface-container-low py-12 md:py-16 border-b border-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold text-secondary uppercase tracking-wider mb-2">
                MOST WANTED
              </p>
              <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface">
                THE GOOD STUFF.
              </h2>
              <p className="font-body text-[16px] text-on-surface-variant mt-2">
                Your next fitness favourite is waiting.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('shop', { category: 'all' })}
              className="inline-flex items-center gap-1.5 font-label text-[12px] font-bold uppercase tracking-wider text-primary hover:text-on-surface transition-colors w-fit cursor-pointer"
            >
              View All Products <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 items-stretch">
            {bestsellers.map((p) => {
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
        </div>
      </section>

      {/* SECTION 4: BRAND DIFFERENTIATION */}
      <section className="bg-surface py-12 md:py-16 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8 md:gap-10">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">
              THE FUELBITE STANDARD
            </p>
            <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface">
              NOT YOUR BASIC FITNESS STORE.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            <article className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4 h-full">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-surface-container border border-outline-variant text-primary">
                <Utensils className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                FLAVOUR FIRST
              </h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Discover enjoyable nutrition products crafted without chalky aftertastes.
              </p>
            </article>

            <article className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4 h-full">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-surface-container border border-outline-variant text-secondary">
                <ClipboardCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                MACRO TRANSPARENCY
              </h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Know what goes into your nutrition with batch-tested, honest labels.
              </p>
            </article>

            <article className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4 h-full">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-surface-container border border-outline-variant text-tertiary">
                <Dumbbell className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                FITNESS FOR EVERYONE
              </h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Options for different routines, dietary preferences, and training goals.
              </p>
            </article>

            <article className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col gap-4 h-full">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded bg-surface-container border border-outline-variant text-primary">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                FUEL YOUR ROUTINE
              </h3>
              <p className="font-body text-[14px] text-on-surface-variant">
                Convenient products built for campus, office, and late-night gym bags.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 5: BUILD YOUR STACK */}
      <section
        id="build-stack"
        className="bg-surface-container-low py-12 md:py-16 border-b border-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-1 rounded-sm bg-tertiary text-on-tertiary font-mono text-[11px] font-semibold uppercase mb-3">
                CUSTOM BUNDLES • SAVE UP TO 15%
              </span>
              <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface">
                BUILD YOUR FUEL STACK.
              </h2>
              <p className="font-body text-[16px] text-on-surface-variant mt-2">
                Pick your favourites. Create your own combination.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('stack')}
              className="inline-flex items-center justify-center gap-2 bg-tertiary text-on-tertiary font-label text-[14px] font-bold uppercase tracking-wider px-6 py-3 rounded hover:bg-warm-white hover:text-midnight transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>CREATE YOUR STACK</span>
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {CURATED_STACKS.map((stack) => (
              <article
                key={stack.id}
                className={`bg-surface border rounded-md p-6 flex flex-col justify-between gap-6 h-full transition-colors ${
                  stack.featured
                    ? 'border-primary'
                    : stack.accent === 'tertiary'
                    ? 'border-outline-variant hover:border-tertiary'
                    : 'border-outline-variant hover:border-primary'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-semibold uppercase ${
                        stack.accent === 'tertiary' ? 'text-tertiary' : 'text-primary'
                      }`}
                    >
                      {stack.code}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-secondary uppercase">
                      {stack.saveLabel}
                    </span>
                  </div>
                  <h3 className="font-headline text-[28px] font-extrabold uppercase text-on-surface">
                    {stack.title}
                  </h3>
                  <p className="font-body text-[14px] text-on-surface-variant">{stack.summary}</p>
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {stack.thumbs.map((thumb, i) => (
                      <SmartImage
                        key={i}
                        src={thumb}
                        alt={`${stack.title} item ${i + 1}`}
                        className="w-full aspect-square object-cover rounded border border-outline-variant"
                      />
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
                  <div>
                    <p
                      className={`font-mono text-[15px] font-semibold tabular-nums ${
                        stack.featured ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      ₹{stack.price.toLocaleString('en-IN')}
                    </p>
                    <p className="font-body text-[12px] text-outline line-through tabular-nums">
                      ₹{stack.comparePrice.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: stack.id,
                        name: stack.title,
                        variant: stack.variantLabel,
                        price: stack.price,
                        img: stack.leadImg,
                      })
                    }
                    className={`${
                      stack.accent === 'tertiary'
                        ? 'bg-tertiary text-on-tertiary'
                        : 'bg-primary text-on-primary'
                    } font-label text-[12px] font-bold uppercase tracking-wider px-4 py-2.5 rounded hover:bg-warm-white hover:text-midnight transition-colors whitespace-nowrap cursor-pointer`}
                  >
                    Add Stack
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: MACRO EXPLORER (Warm White Light Contrast Section) */}
      <section
        id="macro-explorer"
        className="bg-light-surface text-on-light-surface py-12 md:py-16 border-b border-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-light-surface mb-2">
                NUTRITION LAB
              </p>
              <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-light-surface">
                WHAT&apos;S INSIDE MATTERS.
              </h2>
            </div>
            <p className="font-body text-[14px] text-on-light-surface/80 max-w-md">
              Compare exact macros per serving across FUELBITE staples. No proprietary blends, no
              hidden sugars.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: 4 Macro Cards */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-surface text-on-surface p-5 rounded-md border border-outline-variant flex flex-col gap-2">
                <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                  PROTEIN
                </span>
                <p className="font-display text-[42px] sm:text-[56px] leading-none font-black text-on-surface tabular-nums">
                  {activeMacro.protein}
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {activeMacro.proteinSub}
                </p>
              </div>
              <div className="bg-surface text-on-surface p-5 rounded-md border border-outline-variant flex flex-col gap-2">
                <span className="font-mono text-[11px] font-semibold text-secondary uppercase">
                  CALORIES
                </span>
                <p className="font-display text-[42px] sm:text-[56px] leading-none font-black text-on-surface tabular-nums">
                  {activeMacro.cal}
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {activeMacro.calSub}
                </p>
              </div>
              <div className="bg-surface text-on-surface p-5 rounded-md border border-outline-variant flex flex-col gap-2">
                <span className="font-mono text-[11px] font-semibold text-tertiary uppercase">
                  CARBOHYDRATES
                </span>
                <p className="font-display text-[42px] sm:text-[56px] leading-none font-black text-on-surface tabular-nums">
                  {activeMacro.carb}
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {activeMacro.carbSub}
                </p>
              </div>
              <div className="bg-surface text-on-surface p-5 rounded-md border border-outline-variant flex flex-col gap-2">
                <span className="font-mono text-[11px] font-semibold text-on-surface-variant uppercase">
                  FAT
                </span>
                <p className="font-display text-[42px] sm:text-[56px] leading-none font-black text-on-surface tabular-nums">
                  {activeMacro.fat}
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  {activeMacro.fatSub}
                </p>
              </div>
            </div>

            {/* Right: Interactive Product Comparison */}
            <div className="lg:col-span-7 bg-surface text-on-surface rounded-md border border-outline-variant p-6 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-4">
                <div>
                  <h3 className="font-headline text-[22px] font-bold uppercase text-on-surface">
                    Macro Comparison
                  </h3>
                  <p className="font-body text-[12px] text-on-surface-variant">
                    Select a product to inspect serving size and macro split
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(MACRO_EXPLORER_DATA) as MacroKey[]).map((key) => {
                    const active = key === macroKey;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setMacroKey(key)}
                        className={`px-3 py-1.5 rounded font-label text-[12px] font-bold uppercase transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container text-on-surface border border-outline-variant hover:border-primary'
                        }`}
                      >
                        {MACRO_EXPLORER_DATA[key].tabLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-title text-[16px] font-semibold text-on-surface">
                    {activeMacro.title}
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                    LAB VERIFIED
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div>
                    <div className="flex justify-between font-mono text-[11px] mb-1">
                      <span className="text-on-surface">PROTEIN</span>
                      <span className="text-primary tabular-nums">{activeMacro.pLabel}</span>
                    </div>
                    <div className="w-full h-3 bg-surface-container rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-200"
                        style={{ width: `${activeMacro.pPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-[11px] mb-1">
                      <span className="text-on-surface">CARBOHYDRATES</span>
                      <span className="text-tertiary tabular-nums">{activeMacro.cLabel}</span>
                    </div>
                    <div className="w-full h-3 bg-surface-container rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-tertiary transition-all duration-200"
                        style={{ width: `${activeMacro.cPct}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-mono text-[11px] mb-1">
                      <span className="text-on-surface">HEALTHY FATS</span>
                      <span className="text-secondary tabular-nums">{activeMacro.fLabel}</span>
                    </div>
                    <div className="w-full h-3 bg-surface-container rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-secondary transition-all duration-200"
                        style={{ width: `${activeMacro.fPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: FUELBITE COMMUNITY */}
      <section className="bg-surface py-12 md:py-16 border-b border-outline-variant">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">
                COMMUNITY • VERIFIED REVIEWS
              </p>
              <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface">
                MADE FOR YOUR GRIND.
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous reviews"
                onClick={() => handleShiftReviews(-1)}
                className="w-10 h-10 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next reviews"
                onClick={() => handleShiftReviews(1)}
                className="w-10 h-10 rounded bg-surface-container-low border border-outline-variant text-on-surface hover:border-primary hover:text-primary flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {visibleReviews.map((rev, idx) => (
              <article
                key={`${rev.author}-${idx}`}
                className="bg-surface-container-low border border-outline-variant rounded-md p-6 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-primary tabular-nums">
                      ★★★★★ {rev.rating}
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant uppercase">
                      VERIFIED BUYER
                    </span>
                  </div>
                  <p className="font-body text-[14px] text-on-surface">{rev.quote}</p>
                </div>
                <div className="pt-4 border-t border-outline-variant">
                  <p className="font-title text-[16px] font-semibold text-on-surface">
                    {rev.author}
                  </p>
                  <p className="font-body text-[12px] text-on-surface-variant">{rev.meta}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: BRAND STORY */}
      <section
        id="brand-story"
        className="bg-surface-container-low py-12 md:py-16 border-b border-outline-variant"
      >
        <div className="max-w-[1360px] mx-auto px-4 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 rounded-md overflow-hidden border border-outline-variant">
            <SmartImage
              src={IMAGES.brandStory}
              alt="Young Indian athletes training together in a modern gym"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col items-start gap-6">
            <p className="font-mono text-[11px] font-semibold text-secondary uppercase tracking-wider">
              OUR STORY
            </p>
            <h2 className="font-display text-[32px] leading-[36px] md:text-[56px] md:leading-[58px] font-black uppercase text-on-surface text-balance">
              WE&apos;RE HERE TO CHANGE YOUR FUEL GAME.
            </h2>
            <p className="font-body text-[16px] text-on-surface-variant max-w-prose text-pretty">
              From everyday protein cravings to your fitness essentials, FUELBITE brings bold
              flavours and accessible nutrition together for a generation that never stops moving.
            </p>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="inline-flex items-center justify-center gap-2 bg-transparent text-on-surface border border-outline-variant font-label text-[14px] font-bold uppercase tracking-wider px-6 py-3 rounded hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              <span>DISCOVER OUR STORY</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 9: NEWSLETTER */}
      <section id="newsletter" className="bg-surface py-12 md:py-16">
        <div className="max-w-[1360px] mx-auto px-4 md:px-10">
          <div className="bg-surface-container-low border border-outline-variant rounded-md p-6 sm:p-8 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-3">
              <p className="font-mono text-[11px] font-semibold text-primary uppercase tracking-wider">
                EARLY ACCESS
              </p>
              <h2 className="font-headline text-[28px] md:text-[40px] font-extrabold uppercase text-on-surface">
                GET IN THE FUEL LOOP.
              </h2>
              <p className="font-body text-[14px] text-on-surface-variant">
                Exclusive drops, new flavours, fitness essentials and fresh updates.
              </p>
            </div>

            <form
              onSubmit={handleNewsletter}
              className="lg:col-span-6 flex flex-col sm:flex-row gap-3"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-surface border border-outline-variant rounded px-4 py-3 text-[14px] text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              <button
                type="submit"
                className="bg-primary text-on-primary font-label text-[14px] font-bold uppercase tracking-wider px-6 py-3 rounded hover:bg-warm-white hover:text-midnight transition-colors cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>

          {newsletterDone && (
            <p className="mt-3 font-mono text-[11px] font-semibold text-primary uppercase">
              Welcome to the Fuel Loop. Watch your inbox for Drop 02.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};
