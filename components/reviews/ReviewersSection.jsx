"use client";

// components/reviews/ReviewersSection.jsx
// Up to 18 reviews: a "cloud" of reviewer photos. Hover (desktop) or tap (mobile) a face to read the review.
// More than 18 reviews: the same faces glide in an endless loop (three rows: top and bottom right -> left, middle left -> right).
// The motion pauses while a card is open, and resumes when the pointer leaves.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Plus, Star } from "lucide-react";
import { api } from "@/lib/api";
import Avatar from "./Avatar";
import { StarsDisplay } from "./Stars";
import { useReviews } from "./ReviewProvider";

// The cloud has room for this many faces; more than this and the faces glide past in the marquee instead.
const MAX = 18;

// Random-looking (but stable) scatter, like a real crowd: x / y are % of the cloud, size is px on desktop.
// Faces are placed one by one, so adding a review never moves the earlier ones.
// The first (latest) reviewer is the big one at the top centre, the rest land anywhere there is room.
function buildLayout(count, height) {
  const W = 800; // rough desktop width, used only to keep faces from overlapping
  let seed = 20260;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const placed = [];
  for (let i = 0; i < count; i++) {
    const r = rnd();
    const size =
      i === 0
        ? 96
        : r < 0.12
          ? 64 + Math.round(rnd() * 22) // big
          : r < 0.36
            ? 44 + Math.round(rnd() * 16) // medium
            : r < 0.62
              ? 28 + Math.round(rnd() * 12) // small
              : 14 + Math.round(rnd() * 10); // very tiny, far away
    let best = null;
    let bestGap = -Infinity;
    for (let t = 0; t < 80; t++) {
      const x = i === 0 ? 50 : 4 + rnd() * 92;
      const y = i === 0 ? 22 : 6 + rnd() * 88;
      let gap = Infinity;
      for (const p of placed) {
        gap = Math.min(gap, Math.hypot(((x - p.x) * W) / 100, ((y - p.y) * height) / 100) - (size + p.size) / 2);
      }
      if (gap >= 10) {
        best = { x, y, size };
        break;
      }
      if (gap > bestGap) {
        bestGap = gap;
        best = { x, y, size };
      }
    }
    placed.push(best);
  }
  return placed;
}

// Marquee (used when there are more reviews than cloud slots)
const MARQUEE_CAP = 150; // most reviews we load for the marquee
const MARQUEE_SIZES = [72, 104, 60, 95, 66, 90, 56, 130, 70, 95, 62, 96]; // px, scaled with --u
const AVG_SIZE = MARQUEE_SIZES.reduce((a, b) => a + b, 0) / MARQUEE_SIZES.length;
const ITEM_GAP = 28; // px between faces
const ROWS = 3; // number of marquee rows
const ROW_SPEEDS = [42, 34, 38]; // px per second, one per row
const MIN_SET_WIDTH = 1800; // one copy of a row must be at least this wide so there is never a gap

// depth of field: the further away (smaller) a face is, the blurrier it is. Hover makes it sharp.
const blurOf = (size) => (size >= 90 ? 0 : size >= 60 ? 1.5 : size >= 44 ? 2.5 : size >= 30 ? 3 : 2);

const PREVIEW_CHARS = 120;

// background sparkles (x / y in %, size in px, animation delay in s)
const SPARKLES = [
  { x: 6, y: 14, s: 14, d: 0 }, { x: 92, y: 10, s: 18, d: 1.1 }, { x: 16, y: 46, s: 10, d: 2.2 },
  { x: 84, y: 40, s: 12, d: 0.6 }, { x: 4, y: 78, s: 16, d: 1.7 }, { x: 95, y: 72, s: 12, d: 2.8 },
  { x: 30, y: 6, s: 10, d: 1.4 }, { x: 70, y: 90, s: 14, d: 0.3 },
];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// Distance from the avatar centre to the card (follows the phone scale via --u)
const offsetOf = (slot) => `calc(${slot.size / 2}px * var(--u) + 14px)`;

// ---------- small helpers ----------
// true once the element has scrolled into view (plays the entrance animations once)
function useInView(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}

// number that counts up when `active` turns true
function useCountUp(target, active, ms = 1200) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active || target == null) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf;
    let start;
    const step = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / ms);
      setValue(target * (1 - Math.pow(1 - p, 3))); // ease-out
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active, ms]);
  return value;
}

// green boxed stars (white star on a green square, grey when empty)
function BoxStars({ rating, size = 18 }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`grid place-items-center ${n <= Math.round(rating) ? "bg-emerald-500" : "bg-slate-200"}`}
          style={{ width: size, height: size }}
        >
          <Star size={Math.round(size * 0.66)} strokeWidth={1.5} className="fill-white text-white" />
        </span>
      ))}
    </span>
  );
}

// Position of the card next to a cloud avatar
const cloudCardStyle = (slot) => {
  const below = slot.y <= 50; // lower avatars open the card upwards so it never runs off the bottom
  return below
    ? { left: `${slot.x}%`, top: `calc(${slot.y}% + ${offsetOf(slot)})`, transform: `translateX(-${slot.x}%)` }
    : { left: `${slot.x}%`, bottom: `calc(${100 - slot.y}% + ${offsetOf(slot)})`, transform: `translateX(-${slot.x}%)` };
};

function ReviewCard({ review, style, arrow, onEnter, onLeave }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.message.length > PREVIEW_CHARS;

  return (
    <div
      data-review-card
      role="tooltip"
      style={style}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="rv-pop absolute z-40 w-[min(320px,calc(100vw-3rem))] text-left"
    >
      <div className="relative rounded-[4px] border border-slate-200 bg-white p-4 shadow-[0_12px_32px_-10px_rgba(15,23,42,0.28)]">
        {/* little pointer towards the face */}
        <span
          aria-hidden
          className={`absolute h-3 w-3 rotate-45 border-slate-200 bg-white ${
            arrow.atTop ? "-top-1.5 border-l border-t" : "-bottom-1.5 border-b border-r"
          }`}
          style={{ left: `clamp(14px, ${arrow.left}, calc(100% - 14px))`, marginLeft: -6 }}
        />

        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-700">{review.name}</p>
            <p className="text-[11px] text-slate-400">{formatDate(review.createdAt)}</p>
          </div>
          {review.rating && <BoxStars rating={review.rating} />}
        </div>

        <p className="mt-3 text-[15px] font-semibold leading-snug text-slate-800">{review.serviceLabel}</p>

        <p
          className={`mt-1.5 whitespace-pre-line break-words [overflow-wrap:anywhere] text-[13px] leading-relaxed text-slate-500 ${
            expanded ? "max-h-40 overflow-y-auto" : "line-clamp-3"
          }`}
        >
          {review.message}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-1 text-[13px] font-medium text-[#e8501a] hover:underline"
          >
            {expanded ? "show less" : "read more"}
          </button>
        )}

        {review.product && (
          <a
            href={review.product.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center gap-1 text-[12px] font-medium text-[#e8501a] hover:underline"
          >
            {review.product.name} <ExternalLink size={11} />
          </a>
        )}
      </div>
    </div>
  );
}

export default function ReviewersSection() {
  const { openReview, version } = useReviews();

  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [average, setAverage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // the open card: { key, review, slot? (cloud) | pos? (marquee) }
  const [hover, setHover] = useState(null);

  const closeTimer = useRef(null);
  const stageRef = useRef(null); // wrapper the marquee card is positioned against
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef);

  // ---------- data ----------
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // the backend caps a page at 50, so fetch page by page (until MARQUEE_CAP)
      let page = 1;
      let all = [];
      let count = 0;
      let hasMore = true;
      while (hasMore && all.length < MARQUEE_CAP) {
        const data = await api(`/api/reviews?page=${page}&limit=50`);
        all = all.concat(data.reviews);
        count = data.total;
        hasMore = data.hasMore && data.reviews.length > 0;
        page += 1;
      }
      setReviews(all.slice(0, MARQUEE_CAP));
      setTotal(count);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // first load, and reload whenever someone saves a review
  useEffect(() => {
    load();
    api("/api/reviews/summary")
      .then((d) => setAverage(d.average))
      .catch(() => {});
  }, [load, version]);

  // ---------- hover / tap ----------
  const cancelClose = () => clearTimeout(closeTimer.current);
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setHover(null), 200); // card closes (and the marquee moves again)
  };
  const showCloud = (rv, slot) => {
    cancelClose();
    setHover({ key: rv.id, review: rv, slot, arrow: { left: `${slot.x}%`, atTop: slot.y <= 50 } });
  };
  // marquee: place the card under the face, kept inside the stage
  const showMarquee = (rv, key, el) => {
    cancelClose();
    const stage = stageRef.current;
    if (!stage) return;
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const cardW = Math.min(320, window.innerWidth - 48);
    const centre = r.left + r.width / 2 - s.left;
    const left = Math.min(Math.max(centre, cardW / 2), s.width - cardW / 2);
    setHover({
      key,
      review: rv,
      pos: { left: `${left}px`, top: `${r.bottom - s.top + 14}px`, transform: "translateX(-50%)" },
      arrow: { left: `${centre - left + cardW / 2}px`, atTop: true },
    });
  };

  // tap outside / Escape closes the card
  const isOpen = hover !== null;
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e) => {
      if (!e.target.closest("[data-review-card], [data-reviewer]")) setHover(null);
    };
    const onKey = (e) => e.key === "Escape" && setHover(null);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const avgShown = useCountUp(average, inView);
  const totalShown = useCountUp(total, inView, 900);

  const isMarquee = reviews.length > MAX;
  const shown = isMarquee ? reviews : reviews.slice(0, MAX);
  const compact = !isMarquee && shown.length <= 3;
  const layout = useMemo(() => buildLayout(Math.min(shown.length, MAX), compact ? 410 : 560), [shown.length, compact]);
  const activeKey = hover?.key ?? null;

  // marquee rows: deal the reviews out between the rows, repeat each so one copy is wide enough
  const rows = isMarquee
    ? Array.from({ length: ROWS }, (_, rowIdx) => {
        const list = shown.filter((_, i) => i % ROWS === rowIdx);
        const reps = Math.max(1, Math.ceil(MIN_SET_WIDTH / (list.length * (AVG_SIZE + ITEM_GAP))));
        const set = [];
        for (let r = 0; r < reps; r++) list.forEach((rv, i) => set.push({ rv, i, r }));
        const setWidth = set.length * (AVG_SIZE + ITEM_GAP);
        return { rowIdx, set, duration: Math.round(setWidth / ROW_SPEEDS[rowIdx]) };
      })
    : [];

  const cardStyle = hover ? (hover.pos ?? cloudCardStyle(hover.slot)) : null;

  const avatarButton = (rv, key, size, blur, onShow, extra = {}) => {
    const active = key === activeKey;
    const tiny = size < 36;
    return (
      <button
        type="button"
        data-reviewer
        aria-label={`Read review by ${rv.name}`}
        onMouseEnter={onShow}
        onMouseLeave={scheduleClose}
        onFocus={onShow}
        onBlur={scheduleClose}
        onClick={onShow}
        style={{ "--blur": `${blur}px` }}
        className={`block h-full w-full rounded-full outline-none transition duration-300 ease-out focus-visible:ring-2 focus-visible:ring-blue-400 ${
          active
            ? `${tiny ? "scale-[2]" : "scale-110"} opacity-100 ring-4 ring-[#e8501a] shadow-xl [filter:blur(0px)]`
            : `opacity-60 [filter:blur(var(--blur))] hover:opacity-100 hover:[filter:blur(0px)] ${tiny ? "hover:scale-[2]" : "hover:scale-110"}`
        }`}
        {...extra}
      >
        <Avatar
          name={rv.name}
          picture={rv.picture}
          className={`h-full w-full ${size >= 80 ? "text-2xl" : size >= 56 ? "text-base" : size >= 36 ? "text-sm" : size >= 26 ? "text-[10px]" : "text-[7px]"}`}
        />
      </button>
    );
  };

  return (
    <section ref={sectionRef} id="reviews" className="relative overflow-hidden bg-gradient-to-br from-white via-[#f4f6ff] to-[#dfe6ff] px-6 py-24 text-slate-950 sm:px-10">
      <style>{`
        @keyframes rvFloat { 0%, 100% { translate: 0 0; } 50% { translate: 0 -8px; } }
        @keyframes rvPop { from { opacity: 0; scale: .9; translate: 0 10px; } to { opacity: 1; scale: 1; translate: 0 0; } }
        @keyframes rvMarquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        @keyframes rvIn { from { opacity: 0; scale: .2; } to { opacity: 1; scale: 1; } }
        @keyframes rvSpin { to { rotate: 360deg; } }
        @keyframes rvShimmer { to { background-position: 200% 0; } }
        @keyframes rvTwinkle { 0%, 100% { opacity: .15; scale: .7; } 50% { opacity: .9; scale: 1.15; } }
        @keyframes rvSheen { 0%, 55% { translate: -150% 0; } 100% { translate: 450% 0; } }
        .rv-float { animation: rvFloat 6s ease-in-out infinite; }
        .rv-float:hover { animation-play-state: paused; }
        .rv-pop { animation: rvPop .28s cubic-bezier(.34, 1.4, .64, 1) both; }
        .rv-in { animation: rvIn .6s cubic-bezier(.34, 1.56, .64, 1) both; }
        .rv-ring-on, .group:hover .rv-ring { animation: rvSpin 2.5s linear infinite; }
        .rv-shimmer { background: linear-gradient(90deg, #2563eb, #8b5cf6, #06b6d4, #2563eb); background-size: 200% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: rvShimmer 6s linear infinite; }
        .rv-twinkle { animation: rvTwinkle 3.6s ease-in-out infinite; }
        .rv-orbit { animation: rvSpin 90s linear infinite; }
        .rv-orbit-rev { animation: rvSpin 70s linear infinite reverse; }
        .rv-sheen { animation: rvSheen 3.4s ease-in-out infinite; }
        .rv-track { animation: rvMarquee var(--rv-dur, 60s) linear infinite; will-change: transform; }
        .rv-viewport[data-paused="true"] .rv-track { animation-play-state: paused; }
        .rv-edge { -webkit-mask-image: linear-gradient(to right, transparent, #000 9%, #000 91%, transparent); mask-image: linear-gradient(to right, transparent, #000 9%, #000 91%, transparent); }
        .rv-viewport { -webkit-mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); mask-image: linear-gradient(to right, transparent, #000 8%, #000 92%, transparent); }
        @media (prefers-reduced-motion: reduce) {
          .rv-float, .rv-pop, .rv-track, .rv-in, .rv-ring-on, .group:hover .rv-ring,
          .rv-shimmer, .rv-twinkle, .rv-orbit, .rv-orbit-rev, .rv-sheen { animation: none; }
          .rv-viewport { overflow-x: auto; }
        }
      `}</style>

      <div className="pointer-events-none absolute -right-24 top-0 h-[600px] w-[600px] rounded-full bg-blue-300/30 blur-3xl" />

      {/* top white fade: blends with the CTA section above */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 sm:h-44 bg-gradient-to-b from-white to-transparent" />

      {/* bottom white fade: blends with the section below */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-44 bg-gradient-to-t from-white to-transparent" />

      {/* twinkling sparkles */}
      {SPARKLES.map((sp, i) => (
        <span
          key={i}
          aria-hidden
          className="rv-twinkle pointer-events-none absolute select-none text-blue-500"
          style={{ left: `${sp.x}%`, top: `${sp.y}%`, fontSize: sp.s, animationDelay: `${sp.d}s` }}
        >
          ✦
        </span>
      ))}

      <div className="relative mx-auto max-w-5xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">Client reviews</p>
        <h2 className="mt-4 text-4xl font-medium leading-tight tracking-tight md:text-5xl">
          Loved by the people <span className="rv-shimmer italic">we build for</span>
        </h2>
        {average && (
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm backdrop-blur">
            <StarsDisplay rating={average} size={16} />
            <span className="font-semibold tabular-nums text-slate-950">{avgShown.toFixed(1)}</span>
            <span className="text-slate-500">average rating</span>
          </p>
        )}
        <p className="mx-auto mt-4 max-w-md text-sm text-slate-600">
          {total > 0
            ? `${Math.round(totalShown)} ${total === 1 ? "review" : "reviews"}. Hover over a profile (or tap on mobile) to read it.`
            : "Real reviews from real clients."}
        </p>

        {isMarquee ? (
          /* ---------- many reviews: faces glide in three rows, forever ---------- */
          <div ref={stageRef} className="relative mx-auto mt-12 w-full max-w-6xl [--u:0.8] sm:[--u:1]">
            <div
              className={`rv-viewport overflow-hidden py-5 transition-opacity duration-700 ${inView ? "opacity-100" : "opacity-0"}`}
              data-paused={hover ? "true" : "false"}
            >
              {rows.map(({ rowIdx, set, duration }) => (
                <div key={rowIdx} className="py-3">
                  <div
                    className="rv-track flex w-max items-center"
                    style={{
                      "--rv-dur": `${duration}s`,
                      animationDelay: `${-rowIdx * 7}s`,
                      // the middle row runs the other way (left -> right)
                      animationDirection: rowIdx === 1 ? "reverse" : "normal",
                    }}
                  >
                    {/* two identical copies: the track slides by exactly one copy, then loops seamlessly */}
                    {[0, 1].map((copy) =>
                      set.map(({ rv, i, r }) => {
                        const size = MARQUEE_SIZES[(i + rowIdx * 2) % MARQUEE_SIZES.length];
                        const key = `${rv.id}:${copy}:${r}`;
                        return (
                          <div
                            key={key}
                            aria-hidden={copy === 1 ? "true" : undefined}
                            className="shrink-0"
                            style={{ paddingRight: ITEM_GAP }}
                          >
                            <div style={{ width: `calc(${size}px * var(--u))`, height: `calc(${size}px * var(--u))` }}>
                              {avatarButton(
                                rv,
                                key,
                                size,
                                blurOf(size),
                                (e) => showMarquee(rv, key, e.currentTarget),
                                copy === 1 ? { tabIndex: -1 } : {}
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ))}
            </div>

            {hover && (
              <ReviewCard
                key={hover.key}
                review={hover.review}
                style={cardStyle}
                arrow={hover.arrow}
                onEnter={cancelClose}
                onLeave={scheduleClose}
              />
            )}
          </div>
        ) : (
          /* ---------- up to 18 reviews: the cloud of faces ---------- */
          <div
            className={`relative mx-auto mt-10 w-full max-w-5xl [--u:0.7] sm:[--u:1] ${
              compact ? "h-[400px] sm:h-[420px]" : "h-[540px] sm:h-[580px]"
            }`}
          >
            <div className="pointer-events-none absolute left-1/2 top-[20%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/20 blur-3xl" />

            {/* faces live in their own layer so the edges can fade out (the card stays outside it) */}
            <div className="rv-edge absolute inset-0">
              {shown.map((rv, i) => {
                const slot = layout[i];
                const pos = {
                  left: `${slot.x}%`,
                  top: `${slot.y}%`,
                  width: `calc(${slot.size}px * var(--u))`,
                  height: `calc(${slot.size}px * var(--u))`,
                  transform: "translate(-50%, -50%)",
                  animationDelay: `${i * 70}ms`, // faces pop in one by one
                };
                const floatStyle = { animationDuration: `${5 + (i % 5)}s`, animationDelay: `${-i * 0.7}s` };

                return (
                  <div key={rv.id} className={`absolute ${inView ? "rv-in" : "opacity-0"} ${rv.id === activeKey ? "z-30" : "z-10"}`} style={pos}>
                    <div className="rv-float h-full w-full" style={floatStyle}>
                      {avatarButton(rv, rv.id, slot.size, blurOf(slot.size), () => showCloud(rv, slot))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* the open review card, placed next to the active face */}
            {hover && (
              <ReviewCard
                key={hover.key}
                review={hover.review}
                style={cardStyle}
                arrow={hover.arrow}
                onEnter={cancelClose}
                onLeave={scheduleClose}
              />
            )}
          </div>
        )}

        {/* states */}
        {loading && reviews.length === 0 && <p className="mt-2 text-sm text-slate-500">Loading reviews...</p>}
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-500">
            {error}{" "}
            <button type="button" onClick={load} className="underline">
              Try again
            </button>
          </p>
        )}
        {!loading && !error && reviews.length === 0 && (
          <p className="mt-2 text-sm text-slate-600">No reviews yet. Be the first to share your experience.</p>
        )}
        {total > shown.length && shown.length > 0 && (
          <p className="mt-2 text-xs text-slate-500">
            Showing the latest {shown.length} of {total} reviews.
          </p>
        )}

        {/* actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={openReview}
            className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3 text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-blue-600/30 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/40 active:scale-95"
          >
            <span aria-hidden className="rv-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/30" />
            <Plus size={14} strokeWidth={3} className="relative transition-transform duration-300 group-hover:rotate-180" />
            <span className="relative">Add your review</span>
          </button>
        </div>
      </div>
    </section>
  );
}