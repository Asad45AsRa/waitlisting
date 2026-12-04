import { adminEmail, clearAdminSession, createAdminSession, isAdmin, startLogin, verifyLogin } from "@/lib/admin";
import { clientIp, rateLimit } from "@/lib/rateLimit";
import { bad, json, normalizeEmail } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET -> { admin: boolean } */
export async function GET() {
  return json({ admin: await isAdmin() });
}

/**
 * POST { email }        -> checks the admin email, then sends a code (or asks for ADMIN_PASSWORD)
 * POST { email, code }  -> checks the code and opens the 8 hour admin session
 */
export async function POST(req: Request) {
  try {
    if (!(await rateLimit(`admin:${clientIp(req)}`, 15, 600))) return bad("Too many tries. Wait a few minutes.", 429);
    const body = await req.json().catch(() => null);
    if (normalizeEmail(body?.email) !== adminEmail()) return bad("This email is not allowed.", 403, "NOT_ALLOWED");

    const code = typeof body?.code === "string" ? body.code.trim() : "";
    if (!code) return json({ ok: true, step: await startLogin() });

    if (!(await verifyLogin(code))) return bad("Wrong or expired code.", 401, "BAD_CODE");
    await createAdminSession();
    return json({ ok: true, done: true });
  } catch (e) {
    console.error("[admin/auth]", e);
    return bad("Could not send the code. Set RESEND_API_KEY or ADMIN_PASSWORD in the env.", 503);
  }
}

export async function DELETE() {
  clearAdminSession();
  return json({ ok: true });
}