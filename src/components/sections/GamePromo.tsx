import { assets } from "@/config/site";
import GoldButton from "../GoldButton";
import Announcement from "./Announcement";

/**
 * Path: src/components/sections/GamePromo.tsx
 *
 * MOBILE  : exactly the old layout (unchanged).
 * DESKTOP : (md and up) Figma sizes, all in vw so it scales like the Figma frame (1231px wide):
 *   - image   : 98.5vw wide, starts 0.97vw left of the screen edge
 *   - gap     : 4.2vw between image and button
 *   - button  : 11.94vw x 3.17vw, but never bigger than the Figma size (147 x 39, text 14px)
 */
export default function GamePromo() {
  return (
    <section id="game" className="relative z-10 px-[2vw] pb-20 pt-4 md:px-0 md:pt-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={assets.gamePreview}
        alt="PerpRun game preview"
        className="mx-auto block h-auto w-full max-w-[1200px] select-none md:mx-0 md:ml-[-0.97vw] md:w-[98.5vw] md:max-w-none"
        draggable={false}
      />

      <div className="mt-10 flex justify-center md:mt-[4.2vw]">
        <GoldButton
          href="/play"
          variant="white"
          className="!h-10 !px-3 !text-[12px] leading-none md:[--u:calc(100vw/1302)] md:!h-[calc(var(--u)*39)] md:!w-[calc(var(--u)*173)] md:!gap-[calc(var(--u)*7)] md:!px-0 md:!text-[length:calc(var(--u)*12.5)] [&>span]:shrink-0 md:[&>span]:!h-[calc(var(--u)*16)] md:[&>span]:!w-[calc(var(--u)*16)] md:[&>span>svg]:!h-[calc(var(--u)*10)] md:[&>span>svg]:!w-[calc(var(--u)*10)]"
        >
          Play PerpRun
        </GoldButton>
      </div>

      <div className="mt-14 px-[3.5vw]">
        <Announcement />
      </div>
    </section>
  );
}