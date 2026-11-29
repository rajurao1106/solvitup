const fromEnv = process.env.NEXT_PUBLIC_API_URL;
export const API_URL = (
  fromEnv !== undefined && fromEnv !== ""
    ? fromEnv
    : process.env.NODE_ENV === "production"
      ? ""
      : "http://localhost:4000"
).replace(/\/$/, "");

const TOKEN_KEY = "solvitup_token";

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage blocked: user simply has to sign in again next visit */
  }
};

export async function api(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}

// services + products rarely change, so fetch them once per page load
let metaPromise;
export function getMeta() {
  if (!metaPromise) {
    metaPromise = api("/api/meta").catch((err) => {
      metaPromise = undefined;
      throw err;
    });
  }
  return metaPromise;
}