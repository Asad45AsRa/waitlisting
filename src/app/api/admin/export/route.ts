import { getDb, PlayerDoc } from "@/lib/mongodb";
import { bad } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/export?type=winners|all   Header: Authorization: Bearer $ADMIN_TOKEN  -> CSV with emails */
export async function GET(req: Request) {
  if (!process.env.ADMIN_TOKEN || req.headers.get("authorization") !== `Bearer ${process.env.ADMIN_TOKEN}`)
    return bad("Unauthorized", 401);

  const type = new URL(req.url).searchParams.get("type") === "all" ? "all" : "winners";
  const cursor = (await getDb())
    .collection<PlayerDoc>("players")
    .find(type === "all" ? {} : { points: { $gt: 0 } })
    .sort({ points: -1, pointsUpdatedAt: 1 });
  if (type === "winners") cursor.limit(100);

  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = ["rank,email,username,level,attempts,points,xFollowed,createdAt"];
  let i = 0;
  for await (const p of cursor)
    lines.push([++i, p.email, p.username, p.level, p.attempts, p.points, p.xFollowed, p.createdAt.toISOString()].map(esc).join(","));

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/csv", "Content-Disposition": `attachment; filename="perpeye-${type}.csv"`, "Cache-Control": "no-store" },
  });
}
