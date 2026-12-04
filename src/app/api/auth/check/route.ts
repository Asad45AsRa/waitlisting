import { getDb } from "@/lib/mongodb";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { bad, isEmail, json } from "@/lib/http";

export const runtime = "nodejs";

/** POST { email } -> { exists: boolean }.  Landing page uses it: new email -> signup, known email -> login. */
export async function POST(req: Request) {
  if (!(await rateLimit(`check:${clientIp(req)}`, 30, 600))) return bad("Too many tries. Wait a few minutes.", 429);
  const body = await req.json().catch(() => null);
  if (!isEmail(body?.email)) return bad("Enter a valid email");
  const email = body.email.trim().toLowerCase();
  const found = await (await getDb()).collection("players").findOne({ email }, { projection: { username: 1 } });
  // Only a finished account (has a username) counts as existing. Half-made ones go through signup again.
  return json({ exists: !!found && typeof found.username === "string" && found.username.length > 0 });
}