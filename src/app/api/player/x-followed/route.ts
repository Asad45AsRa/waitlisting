import { getDb, PlayerDoc } from "@/lib/mongodb";
import { getPlayer } from "@/lib/session";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";

// NOTE: records that the player clicked "Follow". Real verification needs X OAuth + API access.
export async function POST() {
  const p = await getPlayer();
  if (!p) return bad("Not signed in.", 401);
  await (await getDb()).collection<PlayerDoc>("players").updateOne({ _id: p._id }, { $set: { xFollowed: true } });
  return json({ ok: true });
}
