import { getDb } from "./mongodb";

/** Best-effort client IP. Prefers the first x-forwarded-for hop, then x-real-ip. */
export function clientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Fixed-window limiter stored in Mongo (TTL cleaned). Returns true if allowed. */
export async function rateLimit(key: string, limit: number, windowSec: number) {
  try {
    const db = await getDb();
    const bucket = Math.floor(Date.now() / (windowSec * 1000));
    const res = await db.collection("ratelimits").findOneAndUpdate(
      { _id: `${key}:${bucket}` as never },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date(Date.now() + windowSec * 2000) },
      },
      { upsert: true, returnDocument: "after" }
    );
    return (res?.count ?? 1) <= limit;
  } catch (e) {
    // Fail open: a limiter hiccup must never block a real player from logging in or signing up.
    console.error("[rateLimit] failed, allowing request:", e);
    return true;
  }
}