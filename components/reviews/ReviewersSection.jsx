"use client";

// components/reviews/ReviewersSection.jsx
// All reviewers as avatars. Hover (desktop) or tap (mobile) an avatar to read the review.
import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, Plus } from "lucide-react";
import { api } from "@/lib/api";
import Avatar from "./Avatar";
import { StarsDisplay } from "./Stars";
import { useReviews } from "./ReviewProvider";

const LIMIT = 24;
const CARD_W = 320;
const GAP = 12;
const CARD_H_GUESS = 310;

// Fixed position for the floating card, kept inside the viewport.
function cardPosition(rect) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(CARD_W, vw - 32);
  const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, 16), vw - width - 16);
  const fitsBelow = rect.bottom + GAP + CARD_H_GUESS < vh || rect.top < CARD_H_GUESS;
  return fitsBelow
    ? { left, width, top: rect.bottom + GAP }
    : { left, width, bottom: vh - rect.top + GAP };
}

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function ReviewersSection() {
  const { openReview, version } = useReviews();

  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [average, setAverage] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState(null); // { review, rect }

  const closeTimer = useRef(null);

  // ---------- data ----------
  const load = useCallback(async (p) => {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/api/reviews?page=${p}&limit=${LIMIT}`);
      setReviews((prev) => (p === 1 ? data.reviews : [...prev, ...data.reviews]));
      setTotal(data.total);
      setHasMore(data.hasMore);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // first load, and reload whenever someone saves a review
  useEffect(() => {
    load(1);
    api("/api/reviews/summary")
      .then((d) => setAverage(d.average))
      .catch(() => {});
  }, [load, version]);

  // ---------- hover / tap card ----------
  const cancelClose = () => clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setActive(null), 150);
  };
  const show = (review, el) => {
    cancelClose();
    setActive({ review, rect: el.getBoundingClientRect() });
  };

  // close on outside tap, Escape, scroll, resize
  useEffect(() => {
    if (!active) return;
    const close = () => setActive(null);
    const onPointerDown = (e) => {
      if (!e.target.closest("[data-review-card], [data-reviewer]")) close();
    };
    const onKey = (e) => e.key === "Escape" && close();

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
    };
  }, [active]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const r = active?.review;

  return (
    <section id="reviews" className="relative overflow-hidden bg-black px-6 py-24 text-white sm:px-10">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl" />

      <div className="relative mx-auto max-w-5xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gray-400">Client reviews</p>
        <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tight md:text-5xl">
          Loved by the people <span className="italic text-gray-500">we build for</span>
        </h2>
        {average && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <StarsDisplay rating={average} size={16} />
            <span className="font-semibold text-white">{average.toFixed(1)}</span>
            <span className="text-gray-400">average rating</span>
          </p>
        )}
        <p className="mx-auto mt-4 max-w-md text-sm text-gray-400">
          {total > 0
            ? `${total} ${total === 1 ? "review" : "reviews"}. Hover over a profile (or tap on mobile) to read it.`
            : "Real reviews from real clients."}
        </p>

        {/* avatars */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          {reviews.map((rv) => (
            <button
              key={rv.id}
              type="button"
              data-reviewer
              aria-label={`Read review by ${rv.name}`}
              onMouseEnter={(e) => show(rv, e.currentTarget)}
              onMouseLeave={scheduleClose}
              onFocus={(e) => show(rv, e.currentTarget)}
              onBlur={scheduleClose}
              onClick={(e) => show(rv, e.currentTarget)}
              className={`rounded-full outline-none ring-2 transition duration-200 hover:scale-110 focus-visible:scale-110 focus-visible:ring-blue-400 ${
                r?.id === rv.id ? "scale-110 ring-blue-500" : "ring-white/15 hover:ring-blue-500"
              }`}
            >
              <Avatar name={rv.name} picture={rv.picture} className="h-16 w-16 text-lg" />
            </button>
          ))}
        </div>

        {/* states */}
        {loading && reviews.length === 0 && <p className="mt-10 text-sm text-gray-500">Loading reviews...</p>}
        {error && (
          <p role="alert" className="mt-10 text-sm text-red-400">
            {error}{" "}
            <button type="button" onClick={() => load(1)} className="underline">
              Try again
            </button>
          </p>
        )}
        {!loading && !error && reviews.length === 0 && (
          <p className="mt-10 text-sm text-gray-400">No reviews yet. Be the first to share your experience.</p>
        )}

        {/* actions */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {hasMore && (
            <button
              type="button"
              disabled={loading}
              onClick={() => load(page + 1)}
              className="rounded-full border border-white/20 px-7 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-white/10 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Show more"}
            </button>
          )}
          <button
            type="button"
            onClick={openReview}
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-xs font-bold uppercase tracking-widest text-black transition hover:-translate-y-1 hover:bg-blue-600 hover:text-white"
          >
            <Plus size={14} strokeWidth={3} /> Add your review
          </button>
        </div>
      </div>

      {/* floating review card */}
      {active && (
        <div
          data-review-card
          role="tooltip"
          style={cardPosition(active.rect)}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          className="fixed z-[90] rounded-2xl border border-white/70 bg-gradient-to-br from-white via-[#f4f6ff] to-[#dfe6ff] p-5 text-left text-slate-900 shadow-2xl shadow-blue-600/25"
        >
          <div className="flex items-center gap-3">
            <Avatar name={r.name} picture={r.picture} className="h-11 w-11 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-950">{r.name}</p>
              <p className="text-xs text-slate-500">{formatDate(r.createdAt)}</p>
            </div>
          </div>

          {r.rating && (
            <div className="mt-4 flex items-center gap-2">
              <StarsDisplay rating={r.rating} size={18} />
              <span className="text-sm font-semibold text-slate-800">{r.rating}.0</span>
            </div>
          )}

          <div className="mt-3 space-y-2 text-xs">
            <p>
              <span className="text-slate-500">Service: </span>
              <span className="rounded-full bg-blue-600/10 px-2.5 py-1 font-medium text-blue-700">
                {r.serviceLabel}
              </span>
            </p>
            {r.product && (
              <p>
                <span className="text-slate-500">Integration product: </span>
                <a
                  href={r.product.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                >
                  {r.product.name} <ExternalLink size={12} />
                </a>
              </p>
            )}
          </div>

          <p className="mt-4 max-h-40 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {r.message}
          </p>
        </div>
      )}
    </section>
  );
}