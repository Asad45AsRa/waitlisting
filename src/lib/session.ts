import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { getDb, PlayerDoc } from "./mongodb";

const COOKIE = "pe_session";
export const SESSION_HOURS = 24;
const MAX_AGE = 60 * 60 * SESSION_HOURS; // account stays logged in for 24 hours, then the player must log in again
const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || "");

export async function createSession(playerId: string) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  const token = await new SignJWT({ pid: playerId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function clearSession() {
  cookies().set(COOKIE, "", { path: "/", maxAge: 0 });
}

export async function getPlayer(): Promise<PlayerDoc | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret()); // throws when older than 24h
    const db = await getDb();
    return await db
      .collection<PlayerDoc>("players")
      .findOne({ _id: new ObjectId(String(payload.pid)) });
  } catch {
    return null;
  }
}