import { getDb, PlayerDoc } from "@/lib/mongodb";
import { createSession } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { bad, isEmail, json } from "@/lib/http";

export const runtime = "nodejs";
const AVATARS = 21;

/** POST { email, username, avatar } -> creates the player (first visit) and logs them in for 24 hours. */
export async function POST(req: Request) {
  if (!(await rateLimit(`signup:${clientIp(req)}`, 10, 3600))) return bad("Too many tries. Try again later.", 429);
  const body = await req.json().catch(() => null);
  if (!isEmail(body?.email)) return bad("Enter a valid email");
  const email = body.email.trim().toLowerCase();
  const username = String(body?.username ?? "").trim();
  const avatar = Number(body?.avatar);
  if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) return bad("Name: 3-16 letters, numbers or _");
  if (!Number.isInteger(avatar) || avatar < 0 || avatar >= AVATARS) return bad("Pick an avatar");

  const players = (await getDb()).collection<Omit<PlayerDoc, "_id">>("players");
  const now = new Date();
  try {
    // Half-made account from before (email saved, no username): finish it instead of failing on the duplicate email.
    const old = await players.findOne({ email }, { projection: { username: 1 } });
    if (old) {
      if (typeof old.username === "string" && old.username) return bad("This email already has an account. Please log in.", 409);
      await players.updateOne({ _id: old._id }, { $set: { username, avatar, lastLoginAt: now, lastSeenAt: now } });
      await createSession(String(old._id));
      return json({ ok: true, username, avatar });
    }
    const res = await players.insertOne({
      email, username, avatar,
      xFollowed: false,
      points: 0, level: 1, attempts: 0,
      pointsUpdatedAt: now, // tie-break on the leaderboard: earlier to reach a score ranks higher
      createdAt: now, lastSeenAt: now, lastLoginAt: now,
    });
    await createSession(String(res.insertedId));
    return json({ ok: true, username, avatar });
  } catch (e: any) {
    if (e?.code === 11000) {
      const dupEmail = e?.keyPattern?.email || String(e?.message).includes("email_1");
      return bad(dupEmail ? "This email already has an account. Please log in." : "That name is taken. Try another.", 409);
    }
    throw e;
  }
}