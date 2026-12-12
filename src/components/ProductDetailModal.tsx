import { useState } from 'react';
import { Check, Globe, Link2, Minus, Plus, ShieldCheck, Star, X } from 'lucide-react';
import {
  calculateShippingCost,
  formatPrice,
  getDiscountedPrice,
  GLOBAL_COUNTRIES,
} from '../data/catalog';
import type { CurrencyCode, Product, Review } from '../types/sanaish';
import { ProductArtwork } from './ProductArtwork';

interface ProductDetailModalProps {
  product: Product;
  currency: CurrencyCode;
  reviews: Review[];
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
  onWriteReview: (productId: string) => void;
}

export function ProductDetailModal({
  product,
  currency,
  reviews,
  onClose,
  onAddToCart,
  onWriteReview,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0] || 'Standard');
  const [quantity, setQuantity] = useState(1);
  const [shippingCountry, setShippingCountry] = useState(GLOBAL_COUNTRIES[0].name);
  const [linkCopied, setLinkCopied] = useState(false);

  const handleCopyProductLink = async () => {
    const shareUrl = `${window.location.origin}/?product=${encodeURIComponent(product.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const finalPrice = getDiscountedPrice(product.price, product.discountPercent);
  const estimatedShipping = calculateShippingCost(
    shippingCountry,
    'standard_global',
    finalPrice * quantity
  );
  const pointsEstimate = Math.round(finalPrice * quantity * 10);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-3.5 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
          <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-2">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopyProductLink()}
              className="min-h-[38px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-medium text-black dark:text-white inline-flex items-center gap-1.5 hover:border-pink-500 transition-colors"
            >
              {linkCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Copy Gift Link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gift details"
              className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-black dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 sm:p-8 items-start">
          <div className="w-full max-w-[260px] sm:max-w-[300px] mx-auto h-[245px] sm:h-[325px] rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <ProductArtwork imageKey={product.imageKey} alt={product.name} mode="modal" />
          </div>

          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              {product.seasonOffer !== 'none' && (
                <p className="text-xs font-semibold uppercase tracking-wide text-red-500 dark:text-red-400">
                  {product.seasonOffer === 'eid'
                    ? 'Eid Gift Collection'
                    : product.seasonOffer === 'christmas'
                      ? 'Christmas Gift Edit'
                      : 'Valentine Gift Edition'}{' '}
                  · {product.discountPercent}% off
                </p>
              )}

              <h2
                id="pdp-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-black dark:text-white text-balance"
              >
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3">
                <span className="font-mono-tabular text-2xl font-semibold text-black dark:text-white">
                  {formatPrice(finalPrice, currency)}
                </span>
                {product.discountPercent > 0 && (
                  <span className="font-mono-tabular text-sm text-neutral-400 line-through">
                    {formatPrice(product.price, currency)}
                  </span>
                )}
                <span className="text-xs text-neutral-600 dark:text-neutral-400 ml-auto inline-flex items-center gap-1 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />
                  {product.rating.toFixed(1)} ({product.reviewCount + productReviews.length} reviews)
                </span>
              </div>

              <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {product.description}
              </p>

              <div className="space-y-2 pt-1">
                <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block">
                  Select Gift Edition
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                        selectedVariant === variant
                          ? 'bg-black dark:bg-white text-white dark:text-black border-black dark:border-white'
                          : 'bg-white dark:bg-neutral-900 text-black dark:text-white border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-neutral-300 dark:border-neutral-700 rounded-xl bg-neutral-50 dark:bg-neutral-900">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center text-black dark:text-white"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-medium tabular-nums text-black dark:text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                      aria-label="Increase quantity"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center text-black dark:text-white"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pdp-shipping-country"
                    className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
                  >
                    Delivery Destination
                  </label>
                  <select
                    id="pdp-shipping-country"
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    className="w-full h-[44px] px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-xs text-black dark:text-white"
                  >
                    {GLOBAL_COUNTRIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600 dark:text-neutral-400 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  {estimatedShipping === 0
                    ? `Complimentary gift delivery to ${shippingCountry}`
                    : `Est. delivery ${formatPrice(estimatedShipping, currency)}`}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Earn +{pointsEstimate} loyalty points
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={product.stock === 0}
              onClick={() => {
                onAddToCart(product, selectedVariant, quantity);
                onClose();
              }}
              className="w-full min-h-[48px] rounded-xl bg-black dark:bg-white text-white dark:text-black font-medium text-sm hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors"
            >
              {product.stock === 0
                ? 'Currently Out of Stock'
                : `Add to Gift Bag · ${formatPrice(finalPrice * quantity, currency)}`}
            </button>
          </div>
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800 px-5 sm:px-8 py-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-black dark:text-white">
              Customer Gift Reviews
            </h3>
            <button
              type="button"
              onClick={() => onWriteReview(product.id)}
              className="text-xs font-medium text-pink-600 dark:text-pink-400 underline underline-offset-4 hover:opacity-75"
            >
              Write a review
            </button>
          </div>

          {productReviews.length === 0 ? (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              No reviews submitted for this gift yet. Be the first verified customer to share feedback.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {productReviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-medium text-black dark:text-white">
                      {review.authorName}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums text-black dark:text-white">
                      <Star className="w-3 h-3 fill-pink-500 text-pink-500" />
                      {review.rating}.0
                    </span>
                  </div>
                  <p className="text-sm font-medium text-black dark:text-white">
                    {review.title}
                  </p>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
