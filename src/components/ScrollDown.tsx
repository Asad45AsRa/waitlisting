"use client";

import { FiArrowDown } from "react-icons/fi";

export default function ScrollDown({ targetId }: { targetId: string }) {
  return (
    <button
      type="button"
      aria-label="Scroll down"
      onClick={() => document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" })}
      className="fixed bottom-8 right-6 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#d8c48a] to-[#8f7a45] text-black shadow-[0_0_30px_rgba(200,170,90,0.45)] md:bottom-[7vh] md:right-[5.5vw] md:h-14 md:w-14"
    >
      <FiArrowDown className="h-5 w-5" />
    </button>
  );
}
