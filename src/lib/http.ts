import { NextResponse } from "next/server";

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });

/** Error response. `code` is a stable machine-readable value the UI can react to (e.g. "EMAIL_EXISTS"). */
export const bad = (message: string, status = 400, code?: string) =>
  json(code ? { error: message, code } : { error: message }, status);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Trim + lowercase. Every email must go through this before it is validated, queried or stored. */
export const normalizeEmail = (v: unknown): string => (typeof v === "string" ? v.trim().toLowerCase() : "");

/** Validates an already-normalized email string. */
export const isEmail = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0 && v.length <= 254 && EMAIL_RE.test(v);

/** Same shape as the DB check: a finished account always has a non-empty username. */
export const hasUsername = (p: { username?: unknown;[key: string]: unknown } | null | undefined): boolean =>
  !!p && typeof p.username === "string" && p.username.length > 0;