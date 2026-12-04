import { getDb, PlayerDoc, RunDoc } from "@/lib/mongodb";
import { getPlayer } from "@/lib/session";
import { rateLimit } from "@/lib/rateLimit";
import { RULES } from "@/lib/gameRules";
import { bad, json } from "@/lib/http";
import { ensureDailyReset } from "@/lib/giveaway";

export const runtime = "nodejs";

export async function POST() {
  await ensureDailyReset();
  const p = await getPlayer();
  if (!p) return bad("Not signed in.", 401);
  if (!p.username) return bad("Finish setup first (create a username).", 403);
  if (!(await rateLimit(`run:${p._id}`, RULES.MAX_RUNS_PER_HOUR, 3600))) return bad("Slow down.", 429);

  const db = await getDb();
  const run = await db.collection<Omit<RunDoc, "_id">>("runs").insertOne({
    playerId: p._id, startedAt: new Date(), status: "started",
  });
  await db.collection<PlayerDoc>("players").updateOne({ _id: p._id }, { $inc: { attempts: 1 } });
  return json({ runId: String(run.insertedId), attempt: p.attempts + 1, points: p.points, level: p.level });
}