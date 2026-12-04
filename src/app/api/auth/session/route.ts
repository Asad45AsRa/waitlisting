import { getPlayer, clearSession } from "@/lib/session";
import { json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET -> who is logged in right now (null after the 24h session ends). */
export async function GET() {
  const p = await getPlayer();
  return json({ player: p ? { username: p.username, avatar: p.avatar ?? 0, points: p.points, level: p.level } : null });
}

/** DELETE -> log out. */
export async function DELETE() {
  clearSession();
  return json({ ok: true });
}