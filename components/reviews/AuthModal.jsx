"use client";

// components/reviews/AuthModal.jsx
// Step 1: Google sign-in OR username + password (sign in / create account)
import { useState } from "react";
import { api, setToken } from "@/lib/api";
import Modal from "./Modal";
import GoogleButton from "./GoogleButton";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15";

export default function AuthModal({ onClose, onAuthed }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = (data) => {
    setToken(data.token);
    onAuthed(data.user);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await api(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        body: { username, password },
      });
      finish(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const google = async (credential) => {
    setError("");
    setBusy(true);
    try {
      finish(await api("/api/auth/google", { method: "POST", body: { credential } }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <Modal
      title={isLogin ? "Sign in to add your review" : "Create your account"}
      subtitle="It takes less than a minute."
      onClose={onClose}
    >
      <GoogleButton onCredential={google} onError={setError} />

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-widest text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        or
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={submit} className="space-y-3">
        <input
          className={inputClass}
          placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          className={inputClass}
          type="password"
          placeholder="Password"
          autoComplete={isLogin ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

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
          {busy ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-600">
        {isLogin ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(isLogin ? "register" : "login");
            setError("");
          }}
          className="font-medium text-blue-600 hover:underline"
        >
          {isLogin ? "Create an account" : "Sign in"}
        </button>
      </p>
    </Modal>
  );
}