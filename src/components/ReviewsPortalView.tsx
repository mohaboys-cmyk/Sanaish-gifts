import { useState } from 'react';
import { MessageSquarePlus, ShieldCheck, Star } from 'lucide-react';
import type { Product, Review } from '../types/sanaish';

interface ReviewsPortalViewProps {
  products: Product[];
  reviews: Review[];
  isSignedIn: boolean;
  preselectedProductId?: string;
  onSignIn: () => Promise<void>;
  onSubmitReview: (payload: {
    productId: string;
    productName: string;
    rating: number;
    title: string;
    comment: string;
  }) => Promise<void>;
}

export function ReviewsPortalView({
  products,
  reviews,
  isSignedIn,
  preselectedProductId,
  onSignIn,
  onSubmitReview,
}: ReviewsPortalViewProps) {
  const [selectedProductFilter, setSelectedProductFilter] = useState<string>('all');
  const [formProductId, setFormProductId] = useState<string>(
    preselectedProductId || products[0]?.id || ''
  );
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const visibleReviews =
    selectedProductFilter === 'all'
      ? reviews
      : reviews.filter((r) => r.productId === selectedProductFilter);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '4.9';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg('');
    if (!isSignedIn) {
      await onSignIn();
      return;
    }
    const targetProduct = products.find((p) => p.id === formProductId) || products[0];
    if (!targetProduct) return;

    if (title.trim().length < 2 || comment.trim().length < 5) {
      setFeedbackMsg('Please provide a review headline and at least 5 characters of feedback.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitReview({
        productId: targetProduct.id,
        productName: targetProduct.name,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      setTitle('');
      setComment('');
      setRating(5);
      setFeedbackMsg('Thank you — your review is live in the Sanaish gifts portal.');
    } catch (err) {
      setFeedbackMsg(err instanceof Error ? err.message : 'Unable to post review right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-black dark:text-white">
            Customer Gifting Reviews
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            Verified gifting feedback synced in real time across every Sanaish gifts edition.
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5 font-mono-tabular font-semibold text-black dark:text-white">
            <Star className="w-4 h-4 fill-pink-500 text-pink-500" />
            <span>{avgRating} / 5.0</span>
          </div>
          <span className="text-neutral-400">·</span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
            {reviews.length} published reviews
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form
            onSubmit={handleSubmit}
            className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-4 sticky top-24"
          >
            <div className="flex items-center gap-2 text-black dark:text-white">
              <MessageSquarePlus className="w-4 h-4" />
              <h2 className="font-display text-lg font-semibold">Share Gift Feedback</h2>
            </div>

            <div>
              <label
                htmlFor="review-product"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Gift Item
              </label>
              <select
                id="review-product"
                value={formProductId}
                onChange={(e) => setFormProductId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs text-black dark:text-white"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
                Rating
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= rating
                          ? 'fill-pink-500 text-pink-500'
                          : 'text-neutral-300 dark:text-neutral-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="review-title"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Headline
              </label>
              <input
                id="review-title"
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your gifting experience"
                className="w-full h-11 px-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-black dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="review-comment"
                className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5"
              >
                Detailed Review
              </label>
              <textarea
                id="review-comment"
                required
                rows={4}
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell shoppers about gift wrapping, presentation, and delivery service..."
                className="w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-black dark:text-white resize-none"
              />
            </div>

            {feedbackMsg && (
              <p className="text-xs font-medium text-black dark:text-white">{feedbackMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-pink-600 hover:text-white dark:hover:bg-pink-500 dark:hover:text-white disabled:opacity-40 transition-colors"
            >
              {!isSignedIn
                ? 'Sign In to Post Review'
                : submitting
                  ? 'Publishing...'
                  : 'Publish Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="filter-reviews" className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Filter by gift
            </label>
            <select
              id="filter-reviews"
              value={selectedProductFilter}
              onChange={(e) => setSelectedProductFilter(e.target.value)}
              className="h-10 px-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-xs text-black dark:text-white"
            >
              <option value="all">All Gifts ({reviews.length})</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="p-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-black dark:text-white">
                      {review.authorName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{review.productName}</span>
                    {review.verifiedPurchase && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-pink-600 dark:text-pink-400 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-0.5 tabular-nums">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= review.rating
                            ? 'fill-pink-500 text-pink-500'
                            : 'text-neutral-300 dark:text-neutral-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-black dark:text-white">
                  {review.title}
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
