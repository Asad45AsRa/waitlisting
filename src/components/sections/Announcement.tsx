// Path: src/components/sections/Announcement.tsx  (replace the old file)
/* eslint-disable @next/next/no-img-element */
import { assets, site } from "@/config/site";

export default function Announcement() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] items-center gap-4 border-l-[3px] border-[#8f7a45] bg-gradient-to-r from-[#2b2516] via-[#1b1912] to-transparent px-3 py-3 text-left md:px-4">
      <span className="flex h-10 w-10 shrink-0 items-center border border-[#99804A26;] border-1 justify-center bg-[#3b3322] md:h-11 md:w-11">
        <img src={assets.announceIcon} alt="" className="h-5 w-5 object-contain md:h-6 md:w-6" />
      </span>

      <div className="min-w-0">
        <p className="text-[14px] leading-tight text-white">Giveaway Announcement</p>
        <p className="mt-1 text-[11px] leading-snug text-[#8a8a8a] md:text-[12px]">
          The top 100 players on the leaderboard will each receive a $10,000 Perpeye trading account after launch.
          We&apos;ll announce the launch date on X ({site.xHandle}) and the winners on our Discord server.
        </p>
      </div>
    </div>
  );
}