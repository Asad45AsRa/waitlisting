/* Browser-side helpers for the server auth (MongoDB + 24h cookie). */

export type Me = { username: string; avatar: number; points: number; level: number };

export const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export const isValidName = (n: string) => /^[A-Za-z0-9_]{3,16}$/.test(n.trim());

async function api<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "Something went wrong. Try again.");
  return data as T;
}

export const emailExists = async (email: string) => (await api<{ exists: boolean }>("/api/auth/check", "POST", { email })).exists;
export const logIn = (email: string) => api<{ ok: true }>("/api/auth/login", "POST", { email });
export const signUp = (email: string, username: string, avatar: number) =>
  api<{ ok: true }>("/api/auth/signup", "POST", { email, username, avatar });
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
  try { window.sessionStorage.setItem(PENDING_KEY, email.trim().toLowerCase()); } catch { /* ignore */ }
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