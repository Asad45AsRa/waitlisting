import { rebuildSnapshot } from "@/lib/leaderboard";
import { bad, json } from "@/lib/http";
import { autoAnnounceIfDue } from "@/lib/giveaway";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Vercel Cron sends: Authorization: Bearer $CRON_SECRET
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`)
    return bad("Unauthorized", 401);
  const daily = await autoAnnounceIfDue(); // announces the day's top 3 once, when 12:00 AM USA time has passed
  const snap = await rebuildSnapshot();
  return json({ ok: true, daily, rows: snap.rows.length, updatedAt: snap.updatedAt });
}