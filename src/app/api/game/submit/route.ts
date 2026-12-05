import { ObjectId } from "mongodb";
import { getDb, PlayerDoc, RunDoc } from "@/lib/mongodb";
import { getPlayer } from "@/lib/session";
import { RULES } from "@/lib/gameRules";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";

/** Body: { runId, gained, level }  gained = points earned in THIS run (not the total). */
export async function POST(req: Request) {
  const p = await getPlayer();
  if (!p) return bad("Not signed in.", 401);
  const body = await req.json().catch(() => null);
  const gained = Number(body?.gained);
  const level = Number(body?.level);
  const save = typeof body?.save === "string" && body.save.length <= 60000 ? body.save : undefined;
  if (!ObjectId.isValid(body?.runId) || !Number.isInteger(gained) || gained < 0 || !Number.isInteger(level) || level < 1)
    return bad("Invalid payload.");

  const db = await getDb();
  const runs = db.collection<RunDoc>("runs");
  const run = await runs.findOne({ _id: new ObjectId(body.runId), playerId: p._id });
  if (!run || run.status !== "started") return bad("Run not found or already submitted.", 409);

  const seconds = (Date.now() - run.startedAt.getTime()) / 1000;
  const capped = Math.min(seconds, RULES.MAX_RUN_SECONDS);
  const flagged =
    (seconds < RULES.MIN_RUN_SECONDS && gained > 0) ||
    gained > Math.ceil(capped * RULES.MAX_POINTS_PER_SECOND) ||
    level - p.level > RULES.MAX_LEVEL_JUMP_PER_RUN;

  // Close the run exactly once (atomic) so a request can't be replayed.
  const closed = await runs.updateOne(
    { _id: run._id, status: "started" },
    { $set: { status: "submitted", submittedAt: new Date(), gained: flagged ? 0 : gained } }
  );
  if (!closed.modifiedCount) return bad("Run already submitted.", 409);
  if (flagged) return bad("Score rejected.", 422);

  await db.collection<PlayerDoc>("players").updateOne({ _id: p._id }, [
    {
      $set: {
        points: { $add: ["$points", gained] },
        level: { $max: ["$level", level] },
        ...(save ? { save: { $literal: save } } : {}),
        pointsUpdatedAt: gained > 0 ? "$$NOW" : "$pointsUpdatedAt",
      },
    },
  ]);
  const fresh = await db.collection<PlayerDoc>("players").findOne({ _id: p._id });
  return json({ ok: true, points: fresh!.points, level: fresh!.level, attempts: fresh!.attempts });
}