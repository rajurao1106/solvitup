"use client";

// components/reviews/ReviewProvider.jsx
// Holds the signed-in user + the two modals, so any button on the site can call openReview().
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, getToken, setToken } from "@/lib/api";
import AuthModal from "./AuthModal";
import ReviewModal from "./ReviewModal";

const ReviewContext = createContext(null);

export const useReviews = () => {
  const ctx = useContext(ReviewContext);
  if (!ctx) throw new Error("useReviews must be used inside <ReviewProvider>");
  return ctx;
};

export default function ReviewProvider({ children }) {
  const [user, setUser] = useState(null);
  const [modal, setModal] = useState(null); // null | "auth" | "review"
  const [version, setVersion] = useState(0); // bumps after a review is saved -> lists refetch

  // restore the session on page load
  useEffect(() => {
    if (!getToken()) return;
    api("/api/auth/me", { auth: true })
      .then((d) => setUser(d.user))
      .catch((err) => {
        // only forget the token when the server says it is invalid
        if (err.status === 401) setToken(null);
      });
  }, []);

  const openReview = useCallback(() => setModal(user ? "review" : "auth"), [user]);
  const close = useCallback(() => setModal(null), []);
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, openReview, logout, version }), [user, openReview, logout, version]);

  return (
    <ReviewContext.Provider value={value}>
      {children}

      {modal === "auth" && (
        <AuthModal
          onClose={close}
          onAuthed={(u) => {
            setUser(u);
            setModal("review"); // signed in -> open the review form
          }}
        />
      )}
      {modal === "review" && user && (
        <ReviewModal user={user} onClose={close} onSaved={() => setVersion((v) => v + 1)} />
      )}
    </ReviewContext.Provider>
  );
}