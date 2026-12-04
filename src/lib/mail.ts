// Sends the OTP through Resend (https://resend.com). Without a key it logs to the console (dev only).
export async function sendOtpEmail(to: string, code: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY missing");
    console.log(`[DEV OTP] ${to}: ${code}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || "Perpeye <no-reply@yourdomain.com>",
      to,
      subject: `Your Perpeye code: ${code}`,
      html: `<p>Your verification code is</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 10 minutes.</p>`,
    }),
  });
  if (!res.ok) throw new Error(`Mail provider error ${res.status}`);
}
