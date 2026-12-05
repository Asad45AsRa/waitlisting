import { getDb, PlayerDoc, WinnerDoc } from "./mongodb";
import { dayKey } from "./schedule";
import { TOTAL_ACCOUNTS } from "./giveaway";

const LIMIT = 100; // how many players the board returns (everyone with a name, best score first)

export type Row = { rank: number; username: string; avatar: number; level: number; attempts: number; points: number };

// Board = players who finished at least one run (score comes from "game over"). Signup alone adds nobody.
const named = { username: { $type: "string" }, points: { $gt: 0 } } as const;

/** Live leaderboard straight from the players collection: every player's name + score. */
export async function getLeaderboard(): Promise<{ rows: Row[]; totalPlayers: number }> {
  const players = (await getDb()).collection<PlayerDoc>("players");
  const [docs, totalPlayers] = await Promise.all([
    players
      .find(named)
      .sort({ points: -1, pointsUpdatedAt: 1 })
      .limit(LIMIT)
      .project({ username: 1, avatar: 1, level: 1, attempts: 1, points: 1 })
      .toArray(),
    players.countDocuments({ username: { $type: "string" } }),
  ]);
  const rows: Row[] = docs.map((p, i) => ({
    rank: i + 1,
    username: p.username as string,
    avatar: (p.avatar as number) ?? 0,
    level: (p.level as number) ?? 1,
    attempts: (p.attempts as number) ?? 0,
    points: (p.points as number) ?? 0,
  }));
  return { rows, totalPlayers };
}

/** Rank of one player (1 = best), same ordering as the board. */
export async function rankOf(p: Pick<PlayerDoc, "points" | "pointsUpdatedAt">): Promise<number> {
  const players = (await getDb()).collection<PlayerDoc>("players");
  const ahead = await players.countDocuments({
    ...named,
    $or: [{ points: { $gt: p.points } }, { points: p.points, pointsUpdatedAt: { $lt: p.pointsUpdatedAt } }],
  });
  return ahead + 1;
}

/** Kept for /api/cron/leaderboard. The board is live, so this just returns the current top list. */
export async function rebuildSnapshot() {
  const { rows } = await getLeaderboard();
  return { rows, updatedAt: new Date().toISOString() };
}

/**
 * Which round is live right now + which USA-time day it is.
 * Round 1 is active until the first daily announcement (12:00 AM USA time, or the admin's manual button),
 * then round 2 starts, and so on. After all 100 accounts are reserved the giveaway has ended.
 */
export async function getCurrentRound(): Promise<{ round: number; day: string; ended: boolean }> {
  const winners = (await getDb()).collection<WinnerDoc>("winners");
  const [last, reserved] = await Promise.all([winners.find().sort({ round: -1 }).limit(1).next(), winners.countDocuments()]);
  return { round: (last?.round ?? 0) + 1, day: dayKey(), ended: reserved >= TOTAL_ACCOUNTS };
}