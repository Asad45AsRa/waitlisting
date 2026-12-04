import { getPlayer } from "@/lib/session";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";

/** The game calls this on load, so points/level/attempt always resume where the player left off. */
export async function GET() {
  const p = await getPlayer();
  if (!p) return bad("Not signed in.", 401);
  return json({ points: p.points, level: p.level, attempts: p.attempts, username: p.username, avatar: p.avatar, xFollowed: p.xFollowed });
}
