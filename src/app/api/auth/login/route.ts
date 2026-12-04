import { getDb, PlayerDoc } from "@/lib/mongodb";
import { createSession } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { bad, isEmail, json } from "@/lib/http";

export const runtime = "nodejs";

/** POST { email } -> logs an existing player in for 24 hours. */
export async function POST(req: Request) {
  if (!(await rateLimit(`login:${clientIp(req)}`, 20, 600))) return bad("Too many tries. Wait a few minutes.", 429);
  const body = await req.json().catch(() => null);
  if (!isEmail(body?.email)) return bad("Enter a valid email");
  const email = body.email.trim().toLowerCase();

  const players = (await getDb()).collection<PlayerDoc>("players");
  const p = await players.findOneAndUpdate(
    { email },
    { $set: { lastLoginAt: new Date(), lastSeenAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!p) return bad("No account found for this email.", 404);
  if (!p.username) return bad("Account setup is incomplete. Please sign up again.", 409);

  await createSession(String(p._id));
  return json({ ok: true, username: p.username, avatar: p.avatar ?? 0 });
}