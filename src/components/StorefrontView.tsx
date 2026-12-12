import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Check,
  CheckSquare,
  Pause,
  PenLine,
  Play,
  Plus,
  Square,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ATELIER_WRAPPING_IMAGE,
  EXPRESS_COURIER_IMAGE,
  formatPrice,
  getDiscountedPrice,
  HERO_GIFTS_POSTER,
  HERO_GIFTS_VIDEO,
  SEASONAL_CAMPAIGNS,
} from '../data/catalog';
import type { CurrencyCode, Product, ProductCategory, SeasonOffer } from '../types/sanaish';
import {
  CourierRouteIllustration,
  GiftRibbonIllustration,
  GraphicImage,
  HeroRibbonFlourish,
  SectionFlourishStrip,
  WaxSealEmblem,
} from './AtelierGraphics';
import { ProductArtwork } from './ProductArtwork';

interface StorefrontViewProps {
  products: Product[];
  currency: CurrencyCode;
  searchQuery: string;
  selectedSeason: SeasonOffer | 'all';
  onSelectSeason: (season: SeasonOffer | 'all') => void;
  selectedCategory: ProductCategory | 'All';
  onSelectCategory: (cat: ProductCategory | 'All') => void;
  multiSelectMode: boolean;
  onToggleMultiSelectMode: () => void;
  selectedProductIds: string[];
  onToggleProductSelection: (productId: string) => void;
  onAddSelectedToCart: () => void;
  onAddToCart: (product: Product, variant: string, qty: number) => void;
  onOpenProduct: (product: Product) => void;
  onOpenGiftRequests: () => void;
  showOffersSpotlight?: boolean;
}

const HERO_INLINE_VIDEO_ATTRS = {
  'webkit-playsinline': 'true',
  'x5-playsinline': 'true',
} as unknown as React.VideoHTMLAttributes<HTMLVideoElement>;

const CATEGORIES: (ProductCategory | 'All')[] = [
  'All',
  'Gift Boxes',
  'Fragrance',
  'Timepieces',
  'Apparel',
  'Leather Goods',
  'Homeware',
  'Jewelry',
  'Keepsakes',
];

export function StorefrontView({
  products,
  currency,
  searchQuery,
  selectedSeason,
  onSelectSeason,
  selectedCategory,
  onSelectCategory,
  multiSelectMode,
  onToggleMultiSelectMode,
  selectedProductIds,
  onToggleProductSelection,
  onAddSelectedToCart,
  onAddToCart,
  onOpenProduct,
  onOpenGiftRequests,
  showOffersSpotlight = false,
}: StorefrontViewProps) {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [heroPlaying, setHeroPlaying] = useState(false);
  const [heroMuted, setHeroMuted] = useState(true);
  const [heroVideoError, setHeroVideoError] = useState(false);
  const [heroRetryCount, setHeroRetryCount] = useState(0);

  const attemptHeroPlay = useCallback(() => {
    const vid = heroVideoRef.current;
    if (!vid || heroVideoError) return;
    vid.defaultMuted = true;
    vid.muted = heroMuted;
    vid.playsInline = true;
    if (vid.networkState === 0) {
      vid.load();
    }
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise
        .then(() => setHeroPlaying(!vid.paused))
        .catch(() => {
          setHeroPlaying(false);
        });
    }
  }, [heroMuted, heroVideoError]);

  useLayoutEffect(() => {
    const vid = heroVideoRef.current;
    if (!vid || heroVideoError) return;
    vid.defaultMuted = true;
    vid.muted = heroMuted;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', 'true');
    vid.setAttribute('x5-playsinline', 'true');
  }, [heroMuted, heroVideoError, heroRetryCount]);

  useEffect(() => {
    if (heroVideoError) return;
    attemptHeroPlay();
  }, [attemptHeroPlay, heroVideoError, heroRetryCount]);

  useEffect(() => {
    if (heroVideoError || typeof document === 'undefined') return;
    const handleHeroVisibility = () => {
      if (document.visibilityState === 'visible') {
        attemptHeroPlay();
      }
    };
    document.addEventListener('visibilitychange', handleHeroVisibility);
    return () => document.removeEventListener('visibilitychange', handleHeroVisibility);
  }, [attemptHeroPlay, heroVideoError]);

  useEffect(() => {
    if (heroVideoError || heroPlaying || typeof window === 'undefined') return;
    const unlockOnGesture = () => {
      const vid = heroVideoRef.current;
      if (!vid) return;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      if (vid.networkState === 0) {
        vid.load();
      }
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => setHeroPlaying(true)).catch(() => setHeroPlaying(false));
      }
    };
    window.addEventListener('pointerdown', unlockOnGesture, { once: true, passive: true });
    window.addEventListener('touchstart', unlockOnGesture, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('touchstart', unlockOnGesture);
    };
  }, [heroVideoError, heroPlaying]);

  const handleVideoReady = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    vid.muted = heroMuted;
    if (vid.paused) {
      attemptHeroPlay();
    }
  };

  const handleHeroError = () => {
    if (heroRetryCount < 1) {
      setHeroRetryCount((c) => c + 1);
      setHeroPlaying(false);
      return;
    }
    setHeroPlaying(false);
    setHeroVideoError(true);
  };

  const toggleHeroPlay = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.muted = heroMuted;
      void vid.play().then(() => setHeroPlaying(true)).catch(() => {
        vid.muted = true;
        setHeroMuted(true);
        void vid.play().then(() => setHeroPlaying(true)).catch(() => setHeroPlaying(false));
      });
    } else {
      vid.pause();
      setHeroPlaying(false);
    }
  };

  const toggleHeroMute = () => {
    const vid = heroVideoRef.current;
    const nextMuted = !heroMuted;
    if (vid) {
      vid.muted = nextMuted;
    }
    setHeroMuted(nextMuted);
  };

  const activeCategories: (ProductCategory | 'All')[] = [
    'All',
    ...CATEGORIES.filter((cat) => cat !== 'All' && products.some((p) => p.category === cat)),
  ];
  const effectiveCategory = activeCategories.includes(selectedCategory) ? selectedCategory : 'All';

  const filteredProducts = products.filter((p) => {
    const matchesSeason = selectedSeason === 'all' || p.seasonOffer === selectedSeason;
    const matchesCategory = effectiveCategory === 'All' || p.category === effectiveCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.seasonOffer.toLowerCase().includes(q);
    return matchesSeason && matchesCategory && matchesQuery;
  });

  const seasonLabel = (season: SeasonOffer) => {
    if (season === 'eid') return 'Eid Gift';
    if (season === 'christmas') return 'Christmas Gift';
    if (season === 'valentine') return 'Valentine Gift';
    return 'Signature';
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-5 space-y-7 sm:space-y-9 pb-24 md:pb-12">
      {/* Hero Banner with Rich Pink, White & Red Graphics + Resized Gifts Video */}
      {!showOffersSpotlight && !searchQuery.trim() && (
        <section className="relative rounded-2xl overflow-hidden border border-pink-300/90 dark:border-pink-900/70 bg-gradient-to-br from-pink-200/90 via-white to-red-200/85 dark:from-pink-950 dark:via-neutral-950 dark:to-red-950/90">
          {/* Mixed Pink, White & Red Atmospheric Glows & Graphics */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-pink-400/35 blur-3xl" />
          <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-72 rounded-full bg-white/80 dark:bg-pink-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 w-80 h-80 rounded-full bg-red-500/30 blur-3xl" />
          <HeroRibbonFlourish className="pointer-events-none absolute inset-0 w-full h-full opacity-95" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-3.5 sm:gap-5 p-3.5 sm:p-5 lg:p-6">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3 sm:gap-3.5 rounded-2xl bg-white/80 dark:bg-black/65 backdrop-blur-md border border-white/80 dark:border-pink-900/50 p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-[11px] sm:text-xs font-semibold text-red-600 dark:text-pink-300 uppercase tracking-wider">
                  Sanaish gifts · Eid, Christmas &amp; Valentine Editions
                </p>
                <WaxSealEmblem className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 hidden sm:block" />
              </div>

              <div className="max-w-xl space-y-2 sm:space-y-2.5">
                <h1 className="font-display text-lg sm:text-2xl lg:text-3xl font-semibold text-black dark:text-white text-balance leading-tight">
                  We have perfect gifts for every occasion and delivery nationwide.
                </h1>
                <p className="text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 leading-relaxed max-w-lg">
                  Custom floral bouquets, keepsake boxes, satin ribbons, and doorstep delivery crafted in Naira with live order tracking.
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectSeason(selectedSeason === 'all' ? 'eid' : 'all')}
                    className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs sm:text-sm font-medium hover:bg-pink-600 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {selectedSeason === 'all' ? 'Shop Seasonal Gifts' : 'Show All Gifts'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenGiftRequests}
                    className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 py-2 rounded-xl border border-red-400 dark:border-pink-700 bg-white dark:bg-neutral-900 text-black dark:text-white text-xs sm:text-sm font-medium hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <PenLine className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                    <span>Request a Gift Type</span>
                  </button>
                </div>
              </div>

              <div className="pt-2.5 border-t border-pink-200/90 dark:border-neutral-800 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-medium text-neutral-800 dark:text-neutral-200">
                <span>Blush Ribbon Wrapping</span>
                <span aria-hidden="true" className="text-red-500">·</span>
                <span>Floral &amp; Keepsake Hampers</span>
                <span aria-hidden="true" className="text-pink-600">·</span>
                <span>Nationwide Insured Dispatch</span>
              </div>
            </div>

            {/* Resized Gifts Video Column (compact proportions for all link browsers & mobile devices) */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-[180px] sm:w-[215px] lg:w-[235px] h-[220px] sm:h-[265px] lg:h-[290px] rounded-2xl overflow-hidden border-2 border-white dark:border-pink-800/70 bg-black shadow-xl">
                {heroVideoError ? (
                  <div className="relative w-full h-full flex flex-col items-center justify-end p-4 bg-black text-white text-center">
                    <img
                      src={HERO_GIFTS_POSTER}
                      alt="Wrapped gift bouquet showcase"
                      className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
                    />
                    <div className="relative z-10 flex flex-col items-center gap-2 bg-black/75 backdrop-blur-sm rounded-xl p-3 border border-white/20">
                      <button
                        type="button"
                        onClick={() => {
                          setHeroRetryCount(0);
                          setHeroVideoError(false);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-white text-black text-xs font-medium hover:bg-pink-100 transition-colors inline-flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-black" />
                        <span>Play Gifts Video</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <video
                      key={`${HERO_GIFTS_VIDEO}-${heroRetryCount}`}
                      ref={heroVideoRef}
                      src={HERO_GIFTS_VIDEO}
                      poster={HERO_GIFTS_POSTER}
                      autoPlay
                      loop
                      muted={heroMuted}
                      playsInline
                      {...HERO_INLINE_VIDEO_ATTRS}
                      preload="auto"
                      onLoadedMetadata={handleVideoReady}
                      onLoadedData={handleVideoReady}
                      onCanPlay={handleVideoReady}
                      onPlay={() => setHeroPlaying(true)}
                      onPlaying={() => setHeroPlaying(true)}
                      onPause={() => setHeroPlaying(false)}
                      onError={handleHeroError}
                      aria-label="Sanaish gifts crimson heart rose and Ferrero Rocher wrapped gift bouquet showcase video"
                      className="w-full h-full object-cover object-center cursor-pointer block"
                      onClick={toggleHeroPlay}
                    />

                    {!heroPlaying && (
                      <button
                        type="button"
                        onClick={toggleHeroPlay}
                        aria-label="Play gifts showcase video"
                        className="absolute inset-0 z-10 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors"
                      >
                        <span className="w-12 h-12 rounded-full bg-black/80 border border-white/40 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </span>
                      </button>
                    )}
                  </>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

                <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between gap-2">
                  <span className="text-[11px] sm:text-xs font-medium text-white/95 truncate">
                    Wrapped gift bouquet
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={toggleHeroPlay}
                      aria-label={heroPlaying ? 'Pause gifts video' : 'Play gifts video'}
                      className="min-w-[34px] min-h-[34px] rounded-lg bg-black/75 border border-white/30 text-white flex items-center justify-center hover:bg-pink-600 transition-colors"
                    >
                      {heroPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={toggleHeroMute}
                      aria-label={heroMuted ? 'Unmute gifts video' : 'Mute gifts video'}
                      className="min-w-[34px] min-h-[34px] rounded-lg bg-black/75 border border-white/30 text-white flex items-center justify-center hover:bg-pink-600 transition-colors"
                    >
                      {heroMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <SectionFlourishStrip label="Curated Occasions" />

      {/* Seasonal Gift Campaigns */}
      <section aria-labelledby="seasonal-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <GiftRibbonIllustration className="w-11 h-11 shrink-0 hidden sm:block" />
            <div>
              <h2
                id="seasonal-heading"
                className="font-display text-xl sm:text-2xl font-semibold text-black dark:text-white"
              >
                Seasonal Gift Occasions
              </h2>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Choose an occasion to view curated gift offers and automatic savings.
              </p>
            </div>
          </div>
          {selectedSeason !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectSeason('all')}
              className="text-xs font-medium text-pink-600 dark:text-pink-400 underline underline-offset-4"
            >
              View all occasions
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {SEASONAL_CAMPAIGNS.map((campaign) => {
            const active = selectedSeason === campaign.id;
            return (
              <button
                key={campaign.id}
                type="button"
                onClick={() => onSelectSeason(active ? 'all' : campaign.id)}
                className={`group text-left rounded-2xl border overflow-hidden transition-all duration-200 hover:-translate-y-0.5 ${
                  active
                    ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black ring-1 ring-pink-500'
                    : 'border-pink-200/80 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950 text-black dark:text-white hover:border-pink-500 dark:hover:border-white'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                  <GraphicImage
                    src={campaign.image}
                    alt={campaign.imageAlt}
                    fallbackLabel={campaign.title}
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <div
                    className={`flex items-center justify-between gap-2 text-xs mb-1.5 ${
                      active ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-500 dark:text-neutral-400'
                    }`}
                  >
                    <span>{campaign.subtitle}</span>
                    <span
                      className={`font-mono-tabular font-semibold ${
                        active ? 'text-pink-400 dark:text-pink-600' : 'text-pink-600 dark:text-pink-400'
                      }`}
                    >
                      {campaign.promoCode}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold">
                    {campaign.title}
                  </h3>
                  <p
                    className={`text-xs font-semibold mt-1 ${
                      active ? 'text-red-400 dark:text-red-600' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {campaign.discountLabel}
                  </p>
                  <p
                    className={`text-xs mt-2 leading-relaxed line-clamp-2 ${
                      active ? 'text-neutral-300 dark:text-neutral-700' : 'text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    {campaign.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <SectionFlourishStrip label="Gift Collection" />

      {/* Gift Catalog Controls */}
      <section aria-labelledby="catalog-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-pink-200/80 dark:border-neutral-800 pb-4">
          <div>
            <h2
              id="catalog-heading"
              className="font-display text-xl sm:text-2xl font-semibold text-black dark:text-white"
            >
              {selectedSeason === 'all'
                ? 'Curated Gift Catalog'
                : `${SEASONAL_CAMPAIGNS.find((c) => c.id === selectedSeason)?.title || ''} Selection`}
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5 tabular-nums">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'gift' : 'gifts'} ready for wrapped courier delivery
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMultiSelectMode}
              className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                multiSelectMode
                  ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black'
                  : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-black dark:text-white hover:border-black dark:hover:border-white'
              }`}
            >
              {multiSelectMode ? (
                <CheckSquare className="w-4 h-4 text-pink-400" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              <span>{multiSelectMode ? 'Multi-Select Active' : 'Select Multiple Gifts'}</span>
            </button>

            {selectedProductIds.length > 0 && (
              <button
                type="button"
                onClick={onAddSelectedToCart}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-pink-600 text-white text-xs font-medium whitespace-nowrap tabular-nums hover:bg-pink-500 transition-colors"
              >
                Add Selected ({selectedProductIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {activeCategories.map((category) => {
            const active = effectiveCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                  active
                    ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                    : 'bg-white/95 dark:bg-neutral-950 text-neutral-700 dark:text-neutral-300 border-pink-200/80 dark:border-neutral-800 hover:border-black dark:hover:border-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-14 text-center rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950 space-y-3">
            <p className="text-sm font-medium text-black dark:text-white">
              No gifts matched your current filter.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('All');
                  onSelectSeason('all');
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onOpenGiftRequests}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-black dark:border-white text-black dark:text-white text-xs font-medium"
              >
                Request Custom Gift
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredProducts.map((product) => {
              const isSelected = selectedProductIds.includes(product.id);
              const finalPrice = getDiscountedPrice(product.price, product.discountPercent);
              return (
                <article
                  key={product.id}
                  className={`group rounded-2xl border bg-white/95 dark:bg-neutral-950 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 ${
                    isSelected
                      ? 'border-pink-500 ring-1 ring-pink-500'
                      : 'border-pink-200/75 dark:border-neutral-800 hover:border-pink-500/80'
                  }`}
                >
                  <div className="relative h-[220px] sm:h-[240px] lg:h-[260px] w-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
                    <ProductArtwork imageKey={product.imageKey} alt={product.name} mode="card" />

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="absolute inset-0 z-10 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pink-500"
                      aria-label={`View ${product.name}`}
                    />

                    {(multiSelectMode || isSelected) && (
                      <button
                        type="button"
                        onClick={() => onToggleProductSelection(product.id)}
                        aria-label={isSelected ? `Deselect ${product.name}` : `Select ${product.name}`}
                        className={`absolute top-2.5 right-2.5 z-30 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-colors ${
                          isSelected
                            ? 'bg-pink-600 border-pink-500 text-white'
                            : 'bg-black/85 border-white/40 text-white'
                        }`}
                      >
                        {isSelected ? <Check className="w-5 h-5" /> : <Square className="w-5 h-5" />}
                      </button>
                    )}
                  </div>

                  <div className="p-3.5 sm:p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                      <div className="flex items-center gap-1.5 truncate">
                        <span>{product.category}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            product.seasonOffer !== 'none'
                              ? 'text-red-600 dark:text-red-400 font-semibold'
                              : product.stock <= 6
                                ? 'text-pink-600 dark:text-pink-400 font-medium'
                                : ''
                          }
                        >
                          {product.seasonOffer !== 'none'
                            ? `${seasonLabel(product.seasonOffer)} -${product.discountPercent}%`
                            : product.stock <= 6
                              ? `Low stock (${product.stock})`
                              : 'Gift ready'}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-black dark:text-white">
                        <Star className="w-3 h-3 fill-pink-500 text-pink-500" />
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product)}
                        className="text-left font-semibold text-base text-black dark:text-white hover:underline underline-offset-4 line-clamp-1"
                      >
                        {product.name}
                      </button>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-tabular text-base font-semibold text-black dark:text-white">
                          {formatPrice(finalPrice, currency)}
                        </span>
                        {product.discountPercent > 0 && (
                          <span className="font-mono-tabular text-xs text-neutral-400 line-through">
                            {formatPrice(product.price, currency)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!multiSelectMode && (
                          <button
                            type="button"
                            onClick={() => onToggleProductSelection(product.id)}
                            aria-label={`Select ${product.name} for batch add`}
                            title="Select gift"
                            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border transition-colors ${
                              isSelected
                                ? 'border-pink-600 bg-pink-600 text-white'
                                : 'border-neutral-300 dark:border-neutral-700 text-black dark:text-white hover:border-black dark:hover:border-white'
                            }`}
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={product.stock === 0}
                          onClick={() => onAddToCart(product, product.variants[0] || 'Standard', 1)}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{product.stock === 0 ? 'Sold Out' : 'Add Gift'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <SectionFlourishStrip label="Wrapping & Nationwide Delivery" />

      {/* Signature Wrapping, Delivery Showcase & Bespoke Concierge */}
      <section aria-labelledby="atelier-showcase-heading" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-pink-200/80 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950 flex flex-col">
            <div className="aspect-[16/9] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
              <GraphicImage
                src={ATELIER_WRAPPING_IMAGE}
                alt="Sanaish gifts wrapping studio with blush pink ribbons and crimson wax seals"
                fallbackLabel="Signature Gift Wrapping Studio"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                    Atelier Craft &amp; Wax Seal Finish
                  </p>
                  <h2
                    id="atelier-showcase-heading"
                    className="font-display text-xl sm:text-2xl font-semibold text-black dark:text-white"
                  >
                    Hand-Wrapped Boxes, Satin Ribbons &amp; Official Seals
                  </h2>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Every Sanaish gifts order is cushioned in archival tissue, tied in blush satin ribbon, and sealed with our crimson wax crest before courier dispatch.
                  </p>
                </div>
                <WaxSealEmblem className="w-14 h-14 shrink-0 hidden sm:block" />
              </div>

              <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
                <CourierRouteIllustration className="w-full max-w-lg" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="rounded-2xl overflow-hidden border border-pink-200/80 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950 flex-1 flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
                <GraphicImage
                  src={EXPRESS_COURIER_IMAGE}
                  alt="Sealed Sanaish gifts courier parcels prepared for Nigeria and global delivery"
                  fallbackLabel="Insured Gift Courier"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                  Nigeria &amp; Worldwide Courier
                </p>
                <h3 className="font-display text-lg font-semibold text-black dark:text-white">
                  Tracked Door-to-Door Handover
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Checkout cleanly in Naira ({formatPrice(250, currency)} complimentary standard threshold) with live milestone tracking and printable purchase receipts.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl border border-black dark:border-neutral-800 bg-black text-white flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-pink-400">
                  Bespoke Gift Concierge
                </p>
                <h3 className="font-display text-xl font-semibold text-white">
                  Want a specific gift we haven’t listed yet?
                </h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Share your gift type, occasion, and Naira budget — our curators source, wrap, and deliver directly.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenGiftRequests}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white text-black text-sm font-medium whitespace-nowrap inline-flex items-center justify-center gap-2 hover:bg-pink-600 hover:text-white transition-colors"
              >
                <PenLine className="w-4 h-4" />
                <span>Request Type of Gift</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
