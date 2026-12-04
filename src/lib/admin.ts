import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { createHash, randomInt, timingSafeEqual } from "crypto";
import { getDb } from "./mongodb";
import { hashOtp } from "./otp";
import { sendOtpEmail } from "./mail";

const COOKIE = "pe_admin";
const HOURS = 8;
const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || "");

/** The only email allowed into /admin. Change it with ADMIN_EMAIL in .env.local. */
export const adminEmail = () => (process.env.ADMIN_EMAIL || "perpeye.xyz@gmail.com").trim().toLowerCase();

const sha = (v: string) => createHash("sha256").update(v).digest();

/**
 * Step 2 of the admin login.
 *  - ADMIN_PASSWORD set  -> the admin types that password (nothing is emailed)
 *  - otherwise           -> a 6 digit code is emailed to the admin email (dev: printed in the terminal)
 */
export async function startLogin(): Promise<"password" | "otp"> {
  if (process.env.ADMIN_PASSWORD) return "password";
  const email = adminEmail();
  const code = String(randomInt(100000, 1000000));
  await (await getDb()).collection("otps").replaceOne(
    { email },
    { email, hash: hashOtp(email, code), tries: 0, expiresAt: new Date(Date.now() + 10 * 60 * 1000) },
    { upsert: true }
  );
  await sendOtpEmail(email, code);
  return "otp";
}

export async function verifyLogin(code: string): Promise<boolean> {
  const pass = process.env.ADMIN_PASSWORD;
  if (pass) return timingSafeEqual(sha(code), sha(pass));

  const email = adminEmail();
  const otps = (await getDb()).collection("otps");
  const doc = await otps.findOne({ email });
  if (!doc || doc.expiresAt < new Date() || (doc.tries ?? 0) >= 5) return false;
  if (doc.hash !== hashOtp(email, code)) {
    await otps.updateOne({ email }, { $inc: { tries: 1 } });
    return false;
  }
  await otps.deleteOne({ email }); // one use only
  return true;
}

export async function createAdminSession() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  const token = await new SignJWT({ adm: true })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${HOURS}h`)
    .sign(secret());
  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export function clearAdminSession() {
  cookies().set(COOKIE, "", { path: "/", maxAge: 0 });
}

export async function isAdmin(): Promise<boolean> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.adm === true;
  } catch {
    return false;
  }
}