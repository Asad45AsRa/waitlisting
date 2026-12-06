import { getDb, PlayerDoc, WinnerDoc } from "./mongodb";
import { dayKey, prevDayKey, nextResetAt, RESET_TZ } from "./schedule";

export const TOTAL_ACCOUNTS = 100; // 100 accounts x $10K = $1M
export const DAILY_WINNERS = 3;

const named = { username: { $type: "string" }, points: { $gt: 0 } } as const;
const order = { points: -1, pointsUpdatedAt: 1 } as const; // same ordering as the public leaderboard

export type AdminRow = { rank: number; username: string; email: string; level: number; attempts: number; points: number; xFollowed: boolean };
export type WinnerRow = { round: number; rank: number; username: string; email: string; points: number; level: number; announcedAt: string; day: string };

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
  day: w.forDay ?? dayKey(w.announcedAt.getTime()),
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
    nextResetAt: nextResetAt().toISOString(),
    resetTz: RESET_TZ,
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
export async function announceRound(opts: { forDay?: string } = {}) {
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
    forDay: opts.forDay ?? dayKey(now.getTime()),
  }));

  try {
    await winnersCol.insertMany(docs as WinnerDoc[]);
  } catch (e: any) {
    if (e?.code === 11000) throw new Error("RACE"); // someone announced the same round a moment ago
    throw e;
  }

  const winnerIds = top.map((p) => p._id);
  // Sirf top 3 winners: points, level, attempts 0 aur game ka save (checkpoint + coins) delete => game 0 se start hoga.
  await players.updateMany(
    { _id: { $in: winnerIds } },
    { $set: { points: 0, level: 0, attempts: 0, pointsUpdatedAt: now }, $unset: { save: "" } }
  );
  // Winner ki koi adhoori run reset ke baad submit ho kar purane points wapas na jod de.
  await db.collection("runs").updateMany(
    { playerId: { $in: winnerIds }, status: "started" },
    { $set: { status: "submitted", submittedAt: now, gained: 0 } }
  );
  return { round, winners: docs.map((d) => toWinner(d as WinnerDoc)), remaining: remaining - docs.length };
}

/* ---------- automatic daily winners ---------- */
/**
 * Every day at 12:00 AM (USA time zone, see lib/schedule.ts) the top 3 are announced automatically,
 * exactly like the admin button: one $10K account each, then ONLY those 3 players reset to 0.
 * - Safe to call as often as you like: the "meta/dailyReset" document lets exactly ONE caller run each day.
 * - The very first call only starts the clock (no winners are made on the day you deploy).
 */
export async function autoAnnounceIfDue(): Promise<{ ran: boolean; reason?: string }> {
  const db = await getDb();
  const meta = db.collection<{ _id: string; lastDay: string }>("meta");
  const today = dayKey();

  const cur = await meta.findOne({ _id: "dailyReset" });
  if (!cur) {
    try { await meta.insertOne({ _id: "dailyReset", lastDay: today }); } catch { /* another request started it */ }
    return { ran: false, reason: "STARTED" };
  }
  if (cur.lastDay >= today) return { ran: false, reason: "NOT_DUE" };

  // claim today's run (only one request can win this update)
  const claim = await meta.updateOne({ _id: "dailyReset", lastDay: cur.lastDay }, { $set: { lastDay: today } });
  if (!claim.modifiedCount) return { ran: false, reason: "CLAIMED_BY_OTHER" };

  try {
    await announceRound({ forDay: prevDayKey(today) });
    return { ran: true };
  } catch (e: any) {
    if (e?.message === "NO_PLAYERS" || e?.message === "ENDED" || e?.message === "RACE") return { ran: false, reason: e.message };
    await meta.updateOne({ _id: "dailyReset" }, { $set: { lastDay: cur.lastDay } }); // let the next call retry
    throw e;
  }
}

let lastCheck = 0;
/** Cheap wrapper for normal requests: checks at most every 20s per server instance and never throws. */
export async function ensureDailyReset() {
  if (Date.now() - lastCheck < 20_000) return;
  lastCheck = Date.now();
  try { await autoAnnounceIfDue(); } catch (e) { console.error("[daily-reset]", e); lastCheck = 0; }
}

/* ---------- .txt downloads ---------- */
const pad = (n: number) => String(n).padStart(2, "0");
const stamp = () => new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

export async function buildTxt(file: "top100" | "players" | "winners" | "winners-csv"): Promise<string> {
  const db = await getDb();
  if (file === "winners" || file === "winners-csv") {
    const w = (await db.collection<WinnerDoc>("winners").find().sort({ round: 1, rank: 1 }).toArray()).map(toWinner);
    if (file === "winners-csv") {
      const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      return [
        "day,round,rank,username,email,points,level",
        ...w.map((x) => [x.day, x.round, x.rank, x.username, x.email, x.points, x.level].map(q).join(",")),
      ].join("\n");
    }
    const days = Array.from(new Set(w.map((x) => x.day)));
    const out = [`PERPEYE - ALL DAILY WINNERS (${days.length} days, ${w.length}/${TOTAL_ACCOUNTS} accounts reserved) - ${stamp()}`, ""];
    for (const d of days) {
      out.push(`=== ${d} ===`);
      for (const x of w.filter((y) => y.day === d))
        out.push(`#${x.rank} | ${x.username} | ${x.email} | ${x.points} pts | level ${x.level} | round ${x.round}`);
      out.push("");
    }
    return out.join("\n");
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