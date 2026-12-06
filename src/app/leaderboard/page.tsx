// Path: src/app/leaderboard/page.tsx  (replace the old file)
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import LeaderboardView from "@/components/LeaderboardView";
import GoldButton from "@/components/GoldButton";
import Announcement2 from "@/components/sections/Announcement2";
import Footer from "@/components/Footer";
import { assets, site } from "@/config/site";

export const metadata = { title: "Top Players | Perpeye" };

const U = (n: number) => `calc(var(--u) * ${n})`;

/**
 * Figma frame 1292 wide. --u = 1 Figma px. Phones: 1px. md+: scales with the screen (never below 0.8px).
 * The Figma leaderboard header has ONLY the logo (no View Leaderboard / Discord / X buttons).
 */
export default function LeaderboardPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-page [--u:1px] md:[--u:max(0.8px,calc(100vw/1292))]">
      {/* light rays */}
      <div aria-hidden className="fade-bottom pointer-events-none absolute inset-x-0 top-0">
        <Image src={assets.background} alt="" width={0} height={0} sizes="100vw" priority className="h-[38vh] w-full object-cover object-top md:h-auto" />
      </div>

      {/* logo only */}
      <header className="absolute left-0 top-0 z-10 px-4 pt-6 md:px-0 md:pl-[calc(var(--u)*75)] md:pt-[calc(var(--u)*25)]">
        <Link href="/" className="inline-block">
          <Image src={assets.topLogo} alt={site.name} width={0} height={0} sizes="150px" priority className="h-auto w-[100px] md:w-[calc(var(--u)*104)]" />
        </Link>
      </header>

      <section
        className="relative z-10 mx-auto px-4 pb-20 pt-24 md:px-0 md:pt-[calc(var(--u)*112)]"
        style={{ width: "min(calc(var(--u) * 1019), 100%)" }}
      >
        {/* title row: back (left) | title | Play PerpRun (right)  — Figma: 112 -> 208 */}
        <div className="relative mb-8 flex flex-col items-center gap-4 text-center md:mb-0 md:block md:gap-0 md:text-left">
          <div className="flex w-full flex-col items-center gap-4 md:block md:h-[calc(var(--u)*96)]">
            <Link
              href="/"
              aria-label="Back"
              className="flex items-center justify-center self-start border border-white/10 bg-[#1f1f1f] text-white md:absolute md:left-0 md:top-0"
              style={{ width: 42, height: 42 }}
            >
              <FiArrowLeft size={26} strokeWidth={1.5} />
            </Link>

            <div className="pointer-events-none px-2 md:absolute md:inset-x-0 md:top-[calc(var(--u)*-7)] md:text-center">
              <h1 className="font-normal tracking-[-0.02em] text-white text-[2rem] leading-none md:text-[length:calc(var(--u)*40.7)] md:leading-[calc(var(--u)*46)]">Top Players</h1>
              <p className="mt-3 text-[13px] text-[#8a8a8a] md:mt-[calc(var(--u)*7)] md:text-[length:calc(var(--u)*14)] md:leading-[calc(var(--u)*20)]">
                The leaderboard shows the top 100 players. We announce the daily top 3 on Discord every 24 hours. All timings follow UTC.
              </p>
            </div>

            <div className="md:absolute md:right-0 md:top-0">
              <GoldButton
                href="/play"
                variant="white"
                className="!h-10 !px-3 !text-[12px] leading-none md:[--u:calc(100vw/1302)] md:!h-[calc(var(--u)*39)] md:!w-[calc(var(--u)*173)] md:!gap-[calc(var(--u)*7)] md:!px-0 md:!text-[length:calc(var(--u)*12.5)] [&>span]:shrink-0 md:[&>span]:!h-[calc(var(--u)*16)] md:[&>span]:!w-[calc(var(--u)*16)] md:[&>span>svg]:!h-[calc(var(--u)*10)] md:[&>span>svg]:!w-[calc(var(--u)*10)]"
              >
                Play PerpRun
              </GoldButton>
            </div>
          </div>
        </div>

        <LeaderboardView />
        <div className="mt-14">
          <Announcement2 />
        </div>
      </section>

      <Footer />
    </main>
  );
}