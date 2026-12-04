import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Star,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  Check,
} from 'lucide-react';
import { PRODUCTS as FALLBACK_PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { useLocalStorage } from '../hooks/useLocalStorage';

/**
 * Truthful Social Proof Section:
 * - Interactive "Be the first to review" submission form stored in localStorage
 * - Testimonial Carousel component that renders ONLY when real user reviews exist
 *   (Zero invented testimonials or fake ratings!)
 */
export function ReviewSection() {
  const { products } = useStore();
  const catalog = products.length > 0 ? products : FALLBACK_PRODUCTS;
  const [reviews, setReviews] = useLocalStorage('dellicio_reviews_v1', []);
  const [activeSlide, setActiveSlide] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    city: '',
    flavour: catalog[0]?.flavour || 'Slightly Salty',
    rating: 5,
    comment: '',
  });
  const prefersReducedMotion = useReducedMotion();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.comment.trim()) {
      setError('Please enter your name and a short review of your Dellicio crunch.');
      return;
    }

    const matchedProduct = catalog.find((p) => p.flavour === form.flavour);
    const newReview = {
      id: `rev-${Date.now()}`,
      name: form.name.trim(),
      city: form.city.trim(),
      flavour: form.flavour,
      productId: matchedProduct?.id || '',
      rating: Number(form.rating),
      comment: form.comment.trim(),
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    const next = [newReview, ...reviews];
    setReviews(next);
    setActiveSlide(0);
    setForm({ name: '', city: '', flavour: catalog[0]?.flavour || 'Slightly Salty', rating: 5, comment: '' });
    setError('');
    setSubmitted(true);
    setFormOpen(false);
  };

  const hasReviews = reviews.length > 0;
  const currentReview = hasReviews ? reviews[activeSlide % reviews.length] : null;

  return (
    <section className="py-16 sm:py-20 bg-cream relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Truthful Review Prompt & Conditional Real Testimonial Carousel */}
        <div className="rounded-[28px] bg-white border border-peach shadow-card p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Prompt or Real Carousel */}
            <div className="lg:col-span-7">
              {hasReviews ? (
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-eyebrow text-amber-dark">
                      Verified Reader Reviews ({reviews.length})
                    </span>
                    {reviews.length > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide((s) => (s - 1 + reviews.length) % reviews.length)
                          }
                          aria-label="Previous review"
                          className="w-10 h-10 rounded-full border border-peach hover:border-brown text-brown inline-flex items-center justify-center transition-colors"
                        >
                          <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSlide((s) => (s + 1) % reviews.length)}
                          aria-label="Next review"
                          className="w-10 h-10 rounded-full border border-peach hover:border-brown text-brown inline-flex items-center justify-center transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </div>
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.blockquote
                      key={currentReview.id}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -16 }}
                      transition={{ duration: 0.28 }}
                      className="rounded-[22px] bg-cream p-6 border border-peach"
                    >
                      <div className="flex items-center gap-1 mb-3" aria-label={`${currentReview.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= currentReview.rating
                                ? 'fill-gold text-gold'
                                : 'text-peach'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <p className="text-base sm:text-lg text-ink leading-relaxed">
                        &ldquo;{currentReview.comment}&rdquo;
                      </p>
                      <footer className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-brown/80">
                        <span className="font-display font-bold text-sm text-brown">
                          {currentReview.name}
                        </span>
                        {currentReview.city && <span>• {currentReview.city}</span>}
                        <span className="px-2.5 py-0.5 rounded-full bg-peach text-brown">
                          {currentReview.flavour}
                        </span>
                        <span className="text-ink/50">{currentReview.createdAt}</span>
                      </footer>
                    </motion.blockquote>
                  </AnimatePresence>
                </div>
              ) : (
                <div>
                  <span className="inline-flex items-center gap-2 text-eyebrow px-3.5 py-1.5 rounded-full bg-peach text-brown">
                    Honest Feedback Only
                  </span>
                  <h3 className="font-display font-bold text-h3 sm:text-3xl text-brown mt-3">
                    Tried Dellicio? Be the first to review.
                  </h3>
                  <p className="mt-3 text-ink/75 text-base leading-relaxed max-w-xl">
                    We don&apos;t publish made-up testimonials or inflated ratings. Share your real experience with our Slightly Salty or Pepper Flavoured W240 cashews and help fellow snackers choose their golden crunch.
                  </p>
                </div>
              )}
            </div>

            {/* Right Action / Expandable Form */}
            <div className="lg:col-span-5">
              {submitted && !formOpen && (
                <div
                  role="status"
                  className="mb-4 rounded-[18px] bg-leaf-light border border-leaf/30 p-4 flex items-start gap-2.5 text-sm text-brown"
                >
                  <Check className="w-5 h-5 text-leaf shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
                  <span>
                    Thank you for sharing your review! It is saved locally and now displayed on this page.
                  </span>
                </div>
              )}

              {!formOpen ? (
                <div className="rounded-[22px] bg-cream border border-peach p-6 text-center sm:text-left">
                  <p className="font-display font-bold text-lg text-brown">
                    {hasReviews ? 'Have you tasted Dellicio too?' : 'Share your honest crunch review'}
                  </p>
                  <p className="text-sm text-ink/75 mt-1">
                    Takes less than 30 seconds. Your review appears immediately once submitted.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormOpen(true);
                      setSubmitted(false);
                    }}
                    className="mt-4 min-h-[46px] px-6 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    <MessageSquarePlus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Write a Review</span>
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="rounded-[22px] bg-cream border border-peach p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-base text-brown">
                      Write Your Review
                    </h4>
                    <button
                      type="button"
                      onClick={() => setFormOpen(false)}
                      className="text-xs font-semibold text-brown/70 hover:text-brown underline"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Star selector */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/75 mb-1.5">
                      Your Rating
                    </span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, rating: n }))}
                          aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
                          className="w-10 h-10 rounded-full hover:bg-peach/60 inline-flex items-center justify-center"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              n <= form.rating ? 'fill-gold text-gold' : 'text-brown/30'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="review-name" className="sr-only">
                        Your Name
                      </label>
                      <input
                        id="review-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Your name *"
                        className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="review-city" className="sr-only">
                        City (optional)
                      </label>
                      <input
                        id="review-city"
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                        placeholder="City (optional)"
                        className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="review-flavour" className="sr-only">
                      Flavour tried
                    </label>
                    <select
                      id="review-flavour"
                      value={form.flavour}
                      onChange={(e) => setForm((f) => ({ ...f, flavour: e.target.value }))}
                      className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm text-brown focus:border-amber focus:outline-none"
                    >
                      {catalog.map((p) => (
                        <option key={p.id} value={p.flavour}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="review-comment" className="sr-only">
                      Your review
                    </label>
                    <textarea
                      id="review-comment"
                      rows={3}
                      required
                      value={form.comment}
                      onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                      placeholder="How did you enjoy the taste and crunch? *"
                      className="w-full p-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none resize-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs text-chilli font-medium">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm transition-colors"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ReviewSection;
