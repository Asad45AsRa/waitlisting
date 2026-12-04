import { getDb, PlayerDoc, WinnerDoc } from "./mongodb";

export const TOTAL_ACCOUNTS = 100; // 100 accounts x $10K = $1M
export const DAILY_WINNERS = 3;

const named = { username: { $type: "string" }, points: { $gt: 0 } } as const;
const order = { points: -1, pointsUpdatedAt: 1 } as const; // same ordering as the public leaderboard

export type AdminRow = { rank: number; username: string; email: string; level: number; attempts: number; points: number; xFollowed: boolean };
export type WinnerRow = { round: number; rank: number; username: string; email: string; points: number; level: number; announcedAt: string };

const toRow = (p: PlayerDoc, i: number): AdminRow => ({
  rank: i + 1,
  username: p.username as string,
  email: p.email,
  level: p.level ?? 0,
  attempts: p.attempts ?? 0,
  points: p.points ?? 0,
  xFollowed: !!p.xFollowed,
});

const toWinner = (w: WinnerDoc): WinnerRow => ({
  round: w.round, rank: w.rank, username: w.username, email: w.email,
  points: w.points, level: w.level, announcedAt: w.announcedAt.toISOString(),
});

export async function getDashboard() {
  const db = await getDb();
  const players = db.collection<PlayerDoc>("players");
  const winnersCol = db.collection<WinnerDoc>("winners");

  const [top, totalPlayers, playersWithPoints, reserved, winnerDocs] = await Promise.all([
    players.find(named).sort(order).limit(100).toArray(),
    players.countDocuments({ username: { $type: "string" } }),
    players.countDocuments(named),
    winnersCol.countDocuments(),
    winnersCol.find().sort({ round: -1, rank: 1 }).toArray(),
  ]);

  const remaining = Math.max(0, TOTAL_ACCOUNTS - reserved);
  const top100 = top.map(toRow);
  return {
    totalAccounts: TOTAL_ACCOUNTS,
    reserved,
    remaining,
    ended: remaining === 0,
    nextRound: (winnerDocs[0]?.round ?? 0) + 1,
    roundsDone: new Set(winnerDocs.map((w) => w.round)).size,
    totalPlayers,
    playersWithPoints,
    preview: top100.slice(0, Math.min(DAILY_WINNERS, remaining)), // who would win if you announce right now
    top100,
    winners: winnerDocs.map(toWinner),
  };
}

/**
 * Announce the daily top 3: reserve one $10K account for each, then reset ONLY those players to 0 points / level 0.
 * - The last round only gets the accounts that are left (e.g. 1 account -> only 1st place).
 * - A repeat winner gets a new account (every row in `winners` is one account).
 */
export async function announceRound() {
  const db = await getDb();
  const players = db.collection<PlayerDoc>("players");
  const winnersCol = db.collection<WinnerDoc>("winners");

  const remaining = TOTAL_ACCOUNTS - (await winnersCol.countDocuments());
  if (remaining <= 0) throw new Error("ENDED");

  const top = await players.find(named).sort(order).limit(Math.min(DAILY_WINNERS, remaining)).toArray();
  if (!top.length) throw new Error("NO_PLAYERS");

  const last = await winnersCol.find().sort({ round: -1 }).limit(1).next();
  const round = (last?.round ?? 0) + 1;
  const now = new Date();
  const docs = top.map((p, i) => ({
    round, rank: i + 1, playerId: p._id, email: p.email, username: p.username as string,
    avatar: p.avatar ?? 0, points: p.points, level: p.level, announcedAt: now,
  }));

  try {
    await winnersCol.insertMany(docs as WinnerDoc[]);
  } catch (e: any) {
    if (e?.code === 11000) throw new Error("RACE"); // someone announced the same round a moment ago
    throw e;
  }

  await players.updateMany(
    { _id: { $in: top.map((p) => p._id) } },
    { $set: { points: 0, level: 0, pointsUpdatedAt: now } }
  );
  return { round, winners: docs.map((d) => toWinner(d as WinnerDoc)), remaining: remaining - docs.length };
}

/* ---------- .txt downloads ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
const stamp = () => new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

export async function buildTxt(file: "top100" | "players" | "winners"): Promise<string> {
  const db = await getDb();
  if (file === "winners") {
    const w = (await db.collection<WinnerDoc>("winners").find().sort({ round: 1, rank: 1 }).toArray()).map(toWinner);
    return [
      `PERPEYE - DAILY TOP 3 WINNERS (${w.length}/${TOTAL_ACCOUNTS} accounts reserved) - ${stamp()}`, "",
      ...w.map((x) => `Round ${x.round} | #${x.rank} | ${x.username} | ${x.email} | ${x.points} pts | level ${x.level} | ${x.announcedAt.slice(0, 10)}`),
    ].join("\n");
  }
  const players = db.collection<PlayerDoc>("players");
  if (file === "top100") {
    const rows = (await players.find(named).sort(order).limit(100).toArray()).map(toRow);
    return [
      `PERPEYE - TOP 100 PLAYERS - ${stamp()}`, "rank | username | email | level | attempts | points", "",
      ...rows.map((r) => `${pad(r.rank)} | ${r.username} | ${r.email} | ${r.level} | ${r.attempts} | ${r.points}`),
    ].join("\n");
  }
  const rows = (await players.find({ username: { $type: "string" } }).sort(order).toArray()).map(toRow);
  return [
    `PERPEYE - ALL PLAYERS (${rows.length}) - ${stamp()}`, "rank | username | email | level | attempts | points | followed X", "",
    ...rows.map((r) => `${pad(r.rank)} | ${r.username} | ${r.email} | ${r.level} | ${r.attempts} | ${r.points} | ${r.xFollowed ? "yes" : "no"}`),
  ].join("\n");
}