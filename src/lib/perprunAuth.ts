/*
 * Email-only auth (NO emails are sent, no codes, no verification).
 * Data lives in localStorage. Every function is async, so later you can swap this one
 * file for real fetch() calls to a backend without touching any UI code.
 */

export type PerprunUser = {
  email: string;
  username: string;
  avatar: string;
  createdAt: number;
};

export type AuthErrorCode = "INVALID_EMAIL" | "INVALID_NAME" | "EXISTS" | "NOT_FOUND" | "NO_AVATAR" | "STORAGE";

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.code = code;
  }
}

const USERS_KEY = "perprun_users";
const SESSION_KEY = "perprun_session";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_RE = /^[A-Za-z0-9_]{3,16}$/;

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const isValidEmail = (email: string) => EMAIL_RE.test(normalizeEmail(email));
export const isValidName = (name: string) => NAME_RE.test(name.trim());

function readUsers(): Record<string, PerprunUser> {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PerprunUser>) : {};
  } catch {
    return {};
  }
}

function writeUsers(users: Record<string, PerprunUser>) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    throw new AuthError("STORAGE", "Could not save your account. Check your browser storage settings.");
  }
}

function setSession(email: string) {
  try {
    window.localStorage.setItem(SESSION_KEY, email);
  } catch {
    throw new AuthError("STORAGE", "Could not start your session. Check your browser storage settings.");
  }
}

export async function emailExists(email: string): Promise<boolean> {
  return !!readUsers()[normalizeEmail(email)];
}

/** Signup: email + name + avatar, then the user is signed in right away. */
export async function signUp(email: string, username: string, avatar: string): Promise<PerprunUser> {
  const key = normalizeEmail(email);
  const name = username.trim();
  if (!isValidEmail(key)) throw new AuthError("INVALID_EMAIL", "Enter a valid email");
  if (!isValidName(name)) throw new AuthError("INVALID_NAME", "Name: 3-16 letters, numbers or _");
  if (!avatar) throw new AuthError("NO_AVATAR", "Pick an avatar");
  const users = readUsers();
  if (users[key]) throw new AuthError("EXISTS", "This email already has an account. Please log in.");
  const user: PerprunUser = { email: key, username: name, avatar, createdAt: Date.now() };
  users[key] = user;
  writeUsers(users);
  setSession(key);
  return user;
}

/** Login: email only. */
export async function logIn(email: string): Promise<PerprunUser> {
  const key = normalizeEmail(email);
  if (!isValidEmail(key)) throw new AuthError("INVALID_EMAIL", "Enter a valid email");
  const user = readUsers()[key];
  if (!user) throw new AuthError("NOT_FOUND", "No account found for this email.");
  setSession(key);
  return user;
}

/** Current signed-in user (or null). */
export function getSession(): PerprunUser | null {
  if (typeof window === "undefined") return null;
  try {
    const email = window.localStorage.getItem(SESSION_KEY);
    return email ? readUsers()[email] ?? null : null;
  } catch {
    return null;
  }
}

export function logOut() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

/* Email typed on the landing page, carried over to the signup screen (name -> avatar). */
const PENDING_KEY = "perprun_pending_email";

export function setPendingEmail(email: string) {
  try {
    window.sessionStorage.setItem(PENDING_KEY, normalizeEmail(email));
  } catch {
    /* ignore */
  }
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