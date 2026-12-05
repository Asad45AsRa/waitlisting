import { getPlayer } from "@/lib/session";
import { getLeaderboard, getCurrentRound, rankOf, Row } from "@/lib/leaderboard";
import { json } from "@/lib/http";
import { ensureDailyReset } from "@/lib/giveaway";
import { nextResetAt, RESET_TZ } from "@/lib/schedule";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Public. Logged-in players also get their own row ("me"). */
export async function GET() {
  await ensureDailyReset(); // new day (USA time) -> winners are announced + reset before we read the board
  const [{ rows, totalPlayers }, p, cur] = await Promise.all([getLeaderboard(), getPlayer(), getCurrentRound()]);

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
  return json({
    updatedAt: new Date().toISOString(),
    serverNow: Date.now(),
    nextResetAt: nextResetAt().toISOString(),
    resetTz: RESET_TZ,
    loggedIn: !!p?.username,
    round: cur.round, day: cur.day, ended: cur.ended,
    totalPlayers, rows, me,
  });
}