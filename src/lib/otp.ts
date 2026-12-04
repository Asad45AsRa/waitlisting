import { createHash } from "crypto";

export const hashOtp = (email: string, code: string) =>
  createHash("sha256").update(`${email}:${code}:${process.env.JWT_SECRET}`).digest("hex");
