"use client";

// components/reviews/ReviewModal.jsx
// Step 2: service -> (product dropdown if needed) -> review text -> Done
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { api, getMeta } from "@/lib/api";
import Modal from "./Modal";
import { StarsInput } from "./Stars";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";

export default function ReviewModal({ user, onClose, onSaved }) {
  const [meta, setMeta] = useState(null);
  const [service, setService] = useState("");
  const [productKey, setProductKey] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // set after a successful save
  const [editing, setEditing] = useState(false);

  // load services/products, and pre-fill if this user already reviewed
  useEffect(() => {
    let alive = true;
    Promise.all([getMeta(), api("/api/reviews/mine", { auth: true })])
      .then(([m, mine]) => {
        if (!alive) return;
        setMeta(m);
        if (mine.review) {
          setEditing(true);
          setService(mine.review.service);
          setProductKey(mine.review.productKey || "");
          setRating(mine.review.rating || 0);
          setMessage(mine.review.message);
        }
      })
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, []);

  const selected = meta?.services.find((s) => s.key === service);
  const needsProduct = !!selected?.needsProduct;
  const product = meta?.products.find((p) => p.key === productKey);

  const pickService = (key) => {
    setService(key);
    if (!meta.services.find((s) => s.key === key)?.needsProduct) setProductKey("");
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!service) return setError("Please select a service");
    if (needsProduct && !productKey) return setError("Please select a product");
    if (!rating) return setError("Please give a star rating");

    setBusy(true);
    try {
      const data = await api("/api/reviews", {
        method: "POST",
        auth: true,
        body: { service, productKey: needsProduct ? productKey : undefined, rating, message },
      });
      setResult(data);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // ---- success screen ----
  if (result) {
    return (
      <Modal title="Thank you!" onClose={onClose}>
        <div className="text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30">
            <Check size={28} />
          </span>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {result.status === "approved"
              ? "Your review is now live on our website."
              : "Your review was received and will appear on the website after approval."}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      title={editing ? "Edit your review" : "Share your experience"}
      subtitle={`Reviewing as ${user.name}`}
      onClose={onClose}
    >
      {!meta && !error && <p className="text-sm text-slate-500">Loading...</p>}

      {meta && (
        <form onSubmit={submit} className="space-y-5">
          {/* 1. Service */}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-800">Which service did you use?</legend>
            <div className="space-y-2">
              {meta.services.map((s) => {
                const active = s.key === service;
                return (
                  <label
                    key={s.key}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      active
                        ? "border-blue-500 bg-blue-50 text-blue-900 ring-4 ring-blue-500/10"
                        : "border-slate-200 bg-white/70 text-slate-700 hover:border-blue-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={s.key}
                      checked={active}
                      onChange={() => pickService(s.key)}
                      className="h-4 w-4 accent-blue-600"
                    />
                    {s.label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* 2. Product dropdown (only for product integration services) */}
          {needsProduct && (
            <div>
              <label htmlFor="product" className="mb-2 block text-sm font-medium text-slate-800">
                Which product was integrated?
              </label>
              <select
                id="product"
                className={inputClass}
                value={productKey}
                onChange={(e) => setProductKey(e.target.value)}
              >
                <option value="">Select a product</option>
                {meta.products.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.name}
                  </option>
                ))}
              </select>
              {product && (
                <p className="mt-2 break-all text-xs text-slate-500">
                  Link attached automatically: <span className="text-blue-600">{product.link}</span>
                </p>
              )}
            </div>
          )}

          {/* 3. Star rating */}
          <div>
            <p className="mb-2 text-sm font-medium text-slate-800">How would you rate us?</p>
            <StarsInput
              value={rating}
              onChange={(n) => {
                setRating(n);
                setError("");
              }}
            />
          </div>

          {/* 4. Review text */}
          <div>
            <label htmlFor="message" className="mb-2 block text-sm font-medium text-slate-800">
              Your review
            </label>
            <textarea
              id="message"
              rows={4}
              maxLength={1000}
              className={`${inputClass} resize-none`}
              placeholder="Tell us how the work went..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <p className="mt-1 text-right text-xs text-slate-400">{message.length}/1000</p>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Saving..." : "Done"}
          </button>
        </form>
      )}

      {!meta && error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </Modal>
  );
}