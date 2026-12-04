import { isAdmin } from "@/lib/admin";
import { getDashboard } from "@/lib/giveaway";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return bad("Unauthorized", 401);
  return json(await getDashboard());
}