import { isAdmin } from "@/lib/admin";
import { announceRound } from "@/lib/giveaway";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST -> announce today's top 3 (reserve accounts + reset those 3 players). */
export async function POST() {
  if (!(await isAdmin())) return bad("Unauthorized", 401);
  try {
    return json({ ok: true, ...(await announceRound()) });
  } catch (e: any) {
    if (e?.message === "ENDED") return bad("All 100 accounts are already reserved. The giveaway has ended.", 409);
    if (e?.message === "NO_PLAYERS") return bad("No player has points yet.", 409);
    if (e?.message === "RACE") return bad("This round was just announced. Refresh the page.", 409);
    console.error("[admin/announce]", e);
    return bad("Server error. Nothing was changed, try again.", 500);
  }
}