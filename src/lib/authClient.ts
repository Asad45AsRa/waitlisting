/* Browser-side helpers for the server auth (MongoDB + 24h cookie). */

export type Me = { username: string; avatar: number; points: number; level: number };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[A-Za-z0-9_]{3,16}$/;

/** Trim + lowercase. Phone keyboards often add a trailing space or capital letter, so we always clean it first. */
export const normalizeEmail = (e: string) => e.trim().toLowerCase();
export const isValidEmail = (e: string) => EMAIL_RE.test(normalizeEmail(e));
export const isValidName = (n: string) => NAME_RE.test(n.trim());

/** Error thrown by every API call. `code` is the stable code sent by the server (EMAIL_EXISTS, NAME_TAKEN, NOT_FOUND ...). */
export class ApiError extends Error {
  code?: string;
  status: number;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function api<T>(url: string, method: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: "include",
      cache: "no-store",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Network is down / request blocked: show a human message instead of "Failed to fetch".
    throw new ApiError("Can't reach the server. Check your internet and try again.", 0, "NETWORK");
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
  if (!res.ok) throw new ApiError(data.error || "Something went wrong. Try again.", res.status, data.code);
  return data as T;
}

export const emailExists = async (email: string) =>
  (await api<{ exists: boolean }>("/api/auth/check", "POST", { email: normalizeEmail(email) })).exists;

export const logIn = (email: string) => api<{ ok: true }>("/api/auth/login", "POST", { email: normalizeEmail(email) });

export const signUp = (email: string, username: string, avatar: number) =>
  api<{ ok: true }>("/api/auth/signup", "POST", { email: normalizeEmail(email), username: username.trim(), avatar });

export const logOut = () => api<{ ok: true }>("/api/auth/session", "DELETE").catch(() => undefined);

/** Current player, or null when not logged in / the 24h session has ended. */
export async function getMe(): Promise<Me | null> {
  try {
    return (await api<{ player: Me | null }>("/api/auth/session", "GET")).player;
  } catch {
    return null;
  }
}

/* Email typed on the landing page, carried to the signup screen (name -> avatar). */
const PENDING_KEY = "perprun_pending_email";
export function setPendingEmail(email: string) {
  try { window.sessionStorage.setItem(PENDING_KEY, normalizeEmail(email)); } catch { /* ignore */ }
}
export function takePendingEmail(): string | null {
  try {
    const v = window.sessionStorage.getItem(PENDING_KEY);
    window.sessionStorage.removeItem(PENDING_KEY);
    return v;
  } catch {
    return null;
  }
}

/** Only allow same-site paths like /play (blocks //evil.com redirects). */
export const safeNext = (v: string | null | undefined, fallback = "/leaderboard") =>
  v && /^\/(?!\/)/.test(v) ? v : fallback;