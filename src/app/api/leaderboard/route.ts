import { getPlayer } from "@/lib/session";
import { getLeaderboard, rankOf, Row } from "@/lib/leaderboard";
import { json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public. Logged-in players also get their own row ("me"). */
export async function GET() {
  const [{ rows, totalPlayers }, p] = await Promise.all([getLeaderboard(), getPlayer()]);

  let me: Row | null = null;
  if (p?.username) {
    me =
      rows.find((r) => r.username === p.username) ??
      {
        rank: await rankOf(p),
        username: p.username,
        avatar: p.avatar ?? 0,
        level: p.level,
        attempts: p.attempts,
        points: p.points,
      };
  }
  return json({ updatedAt: new Date().toISOString(), totalPlayers, rows, me });
}