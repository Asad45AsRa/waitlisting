/* eslint-disable @next/next/no-img-element */
import { assets } from "@/config/site";

/**
 * Leaderboard-page announcement (Figma). Same design as <Announcement />, but on desktop the box is
 * 68 units wider than the table on each side. --u is set on the leaderboard page (1px on phones).
 */
const U = (n: number) => `calc(var(--u, 1px) * ${n})`;

export default function Announcement2() {
  return (
    <div
      className="flex items-center border-l-[3px] border-[#8f7a45] bg-gradient-to-r from-[#2b2516] via-[#1b1912] to-transparent text-left md:-mx-[calc(var(--u)*68)]"
      style={{ gap: U(9), padding: `${U(11)} ${U(13)}` }}
    >
      <span
        className="flex shrink-0 items-center justify-center border border-[#99804A26] bg-[#3b3322]"
        style={{ width: U(36), height: U(36) }}
      >
        <img src={assets.announceIcon} alt="" className="object-contain" style={{ width: U(18), height: U(18) }} />
      </span>

      <div className="min-w-0">
        <p className="text-white" style={{ fontSize: U(13), lineHeight: U(17) }}>
          Giveaway Announcement
        </p>
        <p className="text-[#8a8a8a]" style={{ marginTop: U(4), fontSize: U(11), lineHeight: U(16) }}>
          Play PerpRun and climb the leaderboard. It shows the top 100 players each day. Every 24 hours, we&apos;ll
          announce the day&apos;s top 3 eligible players on Discord. Each will receive a $10K Perpeye trading account
          after launch,
          <br className="max-md:hidden" /> while accounts remain available.
        </p>
      </div>
    </div>
  );
}