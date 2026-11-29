"use client";

// components/reviews/Stars.jsx
import { useState } from "react";
import { Star } from "lucide-react";

const LABELS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

// Read-only stars (used in the hover card and section header)
export function StarsDisplay({ rating, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={n <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300"}
        />
      ))}
    </span>
  );
}

// Clickable stars (used in the review form)
export function StarsInput({ value, onChange, size = 30 }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex items-center gap-3">
      <div role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="rounded p-0.5 outline-none transition hover:scale-110 focus-visible:ring-4 focus-visible:ring-blue-500/20"
          >
            <Star
              size={size}
              className={n <= shown ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300"}
            />
          </button>
        ))}
      </div>
      {shown > 0 && <span className="text-sm font-medium text-slate-600">{LABELS[shown - 1]}</span>}
    </div>
  );
}