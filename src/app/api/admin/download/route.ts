import { isAdmin } from "@/lib/admin";
import { buildTxt } from "@/lib/giveaway";
import { bad } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/download?file=top100|players|winners (.txt) | winners-csv (.csv) */
export async function GET(req: Request) {
  if (!(await isAdmin())) return bad("Unauthorized", 401);
  const f = new URL(req.url).searchParams.get("file");
  if (f !== "top100" && f !== "players" && f !== "winners" && f !== "winners-csv") return bad("Unknown file.");
  const name = f === "top100" ? "top-100-players" : f === "players" ? "all-players" : f === "winners-csv" ? "daily-winners" : "daily-winners";
  const csv = f === "winners-csv";
  return new Response(await buildTxt(f), {
    headers: {
      "Content-Type": csv ? "text/csv; charset=utf-8" : "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}.${csv ? "csv" : "txt"}"`,
      "Cache-Control": "no-store",
    },
  });
}