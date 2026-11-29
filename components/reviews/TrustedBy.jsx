"use client";

// components/reviews/TrustedBy.jsx
// The avatar row in the hero: 2 latest real reviewers + a "+" button that starts the review flow.
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import Avatar from "./Avatar";
import { useReviews } from "./ReviewProvider";

export default function TrustedBy() {
  const { openReview, version } = useReviews();
  const [latest, setLatest] = useState([]);
  const [total, setTotal] = useState(null); // null = not loaded yet

  useEffect(() => {
    let alive = true;
    api("/api/reviews/summary")
      .then((d) => {
        if (!alive) return;
        setLatest(d.latest);
        setTotal(d.total);
      })
      .catch(() => {}); // the row still works (just the "+") if the server is down
    return () => {
      alive = false;
    };
  }, [version]);

  return (
    <div className="mt-10 flex items-center gap-3">
      <div className="flex -space-x-2">
        {latest.map((r) => (
          <span key={r.id} title={r.name} className="rounded-full border-2 border-white">
            <Avatar name={r.name} picture={r.picture} className="h-8 w-8 text-[11px]" />
          </span>
        ))}
        <button
          type="button"
          onClick={openReview}
          aria-label="Add your review"
          title="Add your review"
          className="grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-blue-600 text-white shadow-md shadow-blue-600/30 transition hover:scale-110 hover:bg-blue-700"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
      </div>
      {/* dynamic text: real number of reviewers from the database */}
      {total !== null && (
        <p className="text-xs leading-tight text-slate-600">
          {total > 0 ? (
            <>
              Trusted by {total.toLocaleString("en-IN")} happy {total === 1 ? "client" : "clients"}
              <br />
              and counting
            </>
          ) : (
            <>
              Be the first
              <br />
              to share a review
            </>
          )}
        </p>
      )}
    </div>
  );
}