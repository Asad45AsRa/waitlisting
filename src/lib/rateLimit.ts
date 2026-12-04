import { getDb } from "./mongodb";

export function clientIp(req: Request) {
  return (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
}

/** Fixed-window limiter stored in Mongo (TTL cleaned). Returns true if allowed. */
export async function rateLimit(key: string, limit: number, windowSec: number) {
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
}
