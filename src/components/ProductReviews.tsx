"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Loader2, PenLine, Star, X } from "lucide-react";

interface Review {
  id: number;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  author: string;
  verified: boolean;
}

const PAGE_SIZE = 6;

function Stars({ value, size = "w-4 h-4" }: { value: number; size?: string }) {
  return (
    <div className="flex" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${size} ${i <= Math.round(value) ? "fill-primary-container text-primary-container" : "text-white/20"}`}
        />
      ))}
    </div>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Approved customer reviews plus a "Write a review" form. New reviews are saved
 * as pending and only appear here after an admin approves them.
 */
export default function ProductReviews({ productId, heading = "Customer reviews" }: { productId: number; heading?: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState({ totalReviews: 0, averageRating: 0 });
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", title: "", comment: "", website: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/products/${productId}/reviews`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data.success) return;
        setReviews(data.data || []);
        setStats(data.stats || { totalReviews: 0, averageRating: 0 });
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!rating) return setError("Please choose a star rating.");
    if (form.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(form.email.trim())) return setError("Please enter a valid email address.");
    if (form.title.trim().length < 3) return setError("Please add a short headline.");
    if (form.comment.trim().length < 10) return setError("Please write at least 10 characters about your experience.");

    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, rating }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || "Couldn't submit your review. Please try again.");
      setDone(data.message || "Thank you! Your review will appear once it's approved.");
      setForm({ name: "", email: "", title: "", comment: "", website: "" });
      setRating(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg bg-surface-container-highest border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-secondary/60 focus:outline-none focus:border-primary-container";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs uppercase text-primary tracking-widest font-semibold">Reviews</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{heading}</h2>
          {stats.totalReviews > 0 ? (
            <div className="flex items-center gap-3">
              <Stars value={stats.averageRating} />
              <span className="text-sm font-bold text-white">{stats.averageRating} / 5</span>
              <span className="text-xs text-secondary">
                based on {stats.totalReviews} {stats.totalReviews === 1 ? "review" : "reviews"}
              </span>
            </div>
          ) : (
            loaded && <p className="text-sm text-secondary">No reviews yet. Bought a QuadBeam Pro? Be the first to share your experience.</p>
          )}
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={() => {
              setFormOpen(true);
              setDone("");
            }}
            className="self-start sm:self-auto px-5 py-2.5 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors flex items-center gap-2"
          >
            <PenLine className="w-4 h-4" />
            Write a review
          </button>
        )}
      </div>

      {formOpen && (
        <div className="rounded-2xl bg-surface-container border border-white/10 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Write a review</h3>
              <p className="text-xs text-secondary mt-1">
                Reviews are checked before they appear. Your email is never shown; we use it to confirm your purchase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-secondary hover:text-white hover:bg-white/5"
              aria-label="Close review form"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {done ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">{done}</div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
              <div>
                <span className="block text-xs font-semibold text-secondary mb-2">Your rating</span>
                <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRating(i)}
                      onMouseEnter={() => setHover(i)}
                      className="p-0.5"
                      aria-label={`${i} star${i > 1 ? "s" : ""}`}
                      aria-pressed={rating === i}
                    >
                      <Star
                        className={`w-7 h-7 ${i <= (hover || rating) ? "fill-primary-container text-primary-container" : "text-white/25"}`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input className={inputClass} placeholder="Your name" value={form.name} onChange={update("name")} maxLength={60} autoComplete="name" aria-label="Your name" />
                <input className={inputClass} type="email" placeholder="Email (not shown publicly)" value={form.email} onChange={update("email")} maxLength={120} autoComplete="email" aria-label="Email" />
              </div>
              <input className={inputClass} placeholder="Headline, e.g. Great for my product shoots" value={form.title} onChange={update("title")} maxLength={100} aria-label="Review headline" />
              <textarea
                className={`${inputClass} min-h-[120px] resize-y`}
                placeholder="What did you like? How are you using it?"
                value={form.comment}
                onChange={update("comment")}
                maxLength={2000}
                aria-label="Your review"
              />
              {/* Honeypot for bots: hidden from people */}
              <input
                type="text"
                value={form.website}
                onChange={update("website")}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                name="website"
              />

              {error && <p className="text-sm text-red-400">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="self-start px-6 py-2.5 rounded-lg bg-primary-container text-white font-semibold text-sm hover:bg-tertiary-container transition-colors disabled:opacity-60 flex items-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit review
              </button>
            </form>
          )}
        </div>
      )}

      {reviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.slice(0, visible).map((r) => (
            <article key={r.id} className="p-5 rounded-2xl bg-surface-container border border-white/5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <Stars value={r.rating} />
                <span className="text-[11px] text-secondary">{formatDate(r.createdAt)}</span>
              </div>
              <h3 className="font-semibold text-white text-sm">{r.title}</h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">{r.comment}</p>
              <div className="mt-auto pt-3 border-t border-white/5 flex items-center gap-2 text-sm">
                <span className="font-semibold text-white">{r.author}</span>
                {r.verified && (
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    Verified buyer
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {reviews.length > visible && (
        <button
          type="button"
          onClick={() => setVisible((v) => v + PAGE_SIZE)}
          className="self-center px-5 py-2.5 rounded-lg border border-white/15 text-white text-sm font-semibold hover:bg-white/5"
        >
          Show more reviews
        </button>
      )}
    </div>
  );
}
