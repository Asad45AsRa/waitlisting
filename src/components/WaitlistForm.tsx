"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiArrowRight } from "react-icons/fi";
import GoldButton from "./GoldButton";
import { ApiError, emailExists, isValidEmail, logIn, setPendingEmail } from "@/lib/authClient";

/** Figma units: 1 unit = 1px on the 1302 x 708 design. --u comes from the desktop hero (page.tsx). */
const U = (n: number) => `calc(var(--u, 1px) * ${n})`;

/**
 * Landing page "Join the waitlist".
 * Nothing runs when the page opens: auth is only touched when the button is clicked.
 *  - no email typed               -> error "Enter your email" (stays on the page)
 *  - email already has an account -> logged in (24h) -> leaderboard
 *  - new email (first time)       -> /auth/signup (name -> avatar) -> leaderboard
 *
 * <WaitlistForm hero />  = desktop hero, exact Figma sizes (input 247x37, button 157x37, gap 6).
 * <WaitlistForm />       = mobile (tall box, full width).
 */
export default function WaitlistForm({ hero = false }: { hero?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    // Empty box: never jump to the leaderboard (a leftover 24h session would skip the form). Ask for the email.
    if (!email.trim()) return setError("Enter your email");
    if (!isValidEmail(email)) return setError("Enter a valid email");
    setBusy(true);
    try {
      if (await emailExists(email)) {
        try {
          await logIn(email);
          router.push("/leaderboard");
        } catch (err) {
          // Account vanished between check and login -> continue as a new signup.
          if (err instanceof ApiError && err.code === "NOT_FOUND") {
            setPendingEmail(email);
            router.push("/auth/signup");
          } else {
            throw err;
          }
        }
      } else {
        // New email: nothing is stored until the player finishes name + avatar on the signup screen.
        setPendingEmail(email);
        router.push("/auth/signup");
      }
    } catch (err) {
      setError((err as Error).message || "Something went wrong.");
      setBusy(false);
    }
  }

  if (hero) {
    return (
      <div style={{ width: U(410) }}>
        <form noValidate onSubmit={submit} style={{ display: "flex", gap: U(6) }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            autoComplete="email"
            style={{ flex: "none", width: U(247), height: U(37), padding: `0 ${U(18)}`, fontSize: U(12.5) }}
            className="border border-[#2e2e2e] bg-[#1c1c1c] text-white placeholder:text-[#666] focus:border-[#8f7a45] focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy}
            style={{ flex: "none", width: U(157), height: U(37), gap: U(4), fontSize: U(12.5) }}
            className="inline-flex items-center justify-center whitespace-nowrap bg-gradient-to-r from-white via-[#d8ceb4] to-[#8f7a45] text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Please wait..." : "Join the waitlist"}
            <span style={{ width: U(18), height: U(18) }} className="flex items-center justify-center rounded-full bg-black text-white">
              <FiArrowRight style={{ width: U(10), height: U(10) }} />
            </span>
          </button>
        </form>
        {error && (
          <p role="alert" className="text-center text-red-400" style={{ marginTop: U(12), fontSize: U(12) }}>
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-[560px]">
      <form noValidate onSubmit={submit} className="flex w-full flex-col gap-3 sm:flex-row sm:gap-2">
        {/* mobile: tall box (flex-none stops the column layout from squashing it) */}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          autoComplete="email"
          className="h-14 w-full flex-none border border-[#2e2e2e] bg-[#1c1c1c] px-4 text-[16px] text-white placeholder:text-[#666] focus:border-[#8f7a45] focus:outline-none sm:h-11 sm:flex-1 sm:text-[14px]"
        />
        <GoldButton type="submit" disabled={busy} className="w-full sm:w-auto">
          {busy ? "Please wait..." : "Join the waitlist"}
        </GoldButton>
      </form>
      {error && <p role="alert" className="mt-3 text-[13px] text-red-400">{error}</p>}
    </div>
  );
}