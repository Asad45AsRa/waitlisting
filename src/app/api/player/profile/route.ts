import { getDb, PlayerDoc } from "@/lib/mongodb";
import { getPlayer } from "@/lib/session";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";
const AVATARS = 21; // matches /public/avatars/0.png ... 20.png

/** Body: { username?: string, avatar?: number } */
export async function POST(req: Request) {
  const p = await getPlayer();
  if (!p) return bad("Not signed in.", 401);
  const body = await req.json().catch(() => ({}));
  const $set: Partial<PlayerDoc> = {};

  if (body.username !== undefined) {
    const u = String(body.username).trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(u)) return bad("Username: 3-16 letters, numbers or _.");
    $set.username = u;
  }
  if (body.avatar !== undefined) {
    const a = Number(body.avatar);
    if (!Number.isInteger(a) || a < 0 || a >= AVATARS) return bad("Invalid avatar.");
    $set.avatar = a;
  }
  if (!Object.keys($set).length) return bad("Nothing to update.");

  try {
    await (await getDb()).collection<PlayerDoc>("players").updateOne({ _id: p._id }, { $set });
  } catch (e: any) {
    if (e?.code === 11000) return bad("That username is taken.", 409);
    throw e;
  }
  return json({ ok: true });
}
