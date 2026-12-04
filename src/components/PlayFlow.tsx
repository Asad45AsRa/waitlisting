"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMe, type Me } from "@/lib/authClient";

/**
 * Path: src/components/PlayFlow.tsx
 * /play : no valid 24h session -> login (then back here). Logged in -> the game, FULL PAGE
 * (no frame, no border, no rounded corners), exactly like the Figma.
 */
export default function PlayFlow() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    getMe().then((m) => (m ? setMe(m) : router.replace("/auth/login?next=/play")));
  }, [router]);

  if (!me) return <div className="fixed inset-0 bg-[#101010]" />;

  return (
    <iframe
      src="/game/game.html"
      title="PerpRun"
      allow="autoplay; fullscreen"
      className="fixed inset-0 block h-[100dvh] w-screen border-0 bg-[#101010]"
    />
  );
}