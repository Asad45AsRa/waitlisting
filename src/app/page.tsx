import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WaitlistForm from "@/components/WaitlistForm";
import Giveaway from "@/components/sections/Giveaway";
import GamePromo from "@/components/sections/GamePromo";
import { assets, site } from "@/config/site";

/**
 * Figma hero (frame 1302 x 708). 1 unit = 1px in Figma, scaled to the screen by --u.
 * --u is defined right here on the desktop hero, so no other file is needed.
 */
const U = (n: number) => `calc(var(--u) * ${n})`;
const heroVars = { ["--u" as string]: "calc(100vw / 1302)" } as React.CSSProperties;

/**
 * Down arrow (public/images/downnarraow.png, 620x620: the real circle is in the middle ~35.5% + glow).
 * DESKTOP ONLY: the wrapper is `hidden md:block`, so on mobile it is never rendered/visible.
 * - The arrow is `fixed`: it stays on the same spot of the screen and never moves when the page scrolls
 *   (desktop Figma: centre x=1210, y=573 of the 1302x708 frame; `top` is min(Figma y, window height - box)
 *   so it stays on screen even in a short window).
 * - It sits inside a wrapper with `clip-path: inset(0)` that covers only the hero section, so it is visible
 *   only while the hero is on screen. Once the hero has scrolled away, no other section ever shows it.
 * - Click => smooth jump to the next section, #giveaway (see scroll-behavior in globals.css).
 * Place it INSIDE the desktop hero (the hero must be `relative`).
 */
function HeroArrow({ targetId }: { targetId: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 [clip-path:inset(0)]">
      <div
        className={
          "pointer-events-none fixed [--u:calc(100vw/1302)] " +
          "md:right-[calc(var(--u)*17)] md:top-[min(calc(var(--u)*498),calc(100svh-var(--u)*160))] " +
          "md:h-[calc(var(--u)*150)] md:w-[calc(var(--u)*150)]"
        }
      >
        <Image src={assets.downArrow} alt="" fill sizes="150px" unoptimized className="object-contain" />
        <a
          href={`#${targetId}`}
          aria-label="Scroll down to the giveaway"
          className="pointer-events-auto absolute left-1/2 top-1/2 h-[35.5%] w-[35.5%] -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8c48a]"
        />
      </div>
    </div>
  );
}

const TAGLINE = [
  "Join the waitlist for early access to Perpeye, get launch updates,",
  "and be among the first to trade on-chain perpetuals on the platform.",
];

export default function Page() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-page">
      {/* Light rays: full width at its natural ratio on desktop, cropped on mobile */}
      <div aria-hidden className="fade-bottom pointer-events-none absolute inset-x-0 top-0">
        <Image
          src={assets.background}
          alt=""
          width={0}
          height={0}
          sizes="100vw"
          priority
          className="h-[38vh] w-full object-cover object-top md:h-auto"
        />
      </div>

      {/* ============ MOBILE hero (no arrow here) ============ */}
      <div className="relative w-full md:hidden">
        <Header />
        <section className="relative z-10 mx-auto flex min-h-[calc(100svh-88px)] w-full flex-col items-center justify-center px-5 pb-12 pt-2 text-center">
          <Image
            src={assets.logo}
            alt={`${site.name} logo`}
            width={0}
            height={0}
            sizes="320px"
            priority
            unoptimized
           className="mx-auto h-auto w-[min(78vw,320px)] -translate-x-[7%]"
          />
          <h1 className="mx-auto mt-4 max-w-[340px] text-center text-[clamp(2rem,9vw,2.6rem)] font-normal leading-[1.1] tracking-[-0.02em] text-white">
            {site.headline}
          </h1>
          <p className="mx-auto mt-4 max-w-[340px] text-center text-[clamp(0.8rem,3.6vw,0.95rem)] leading-relaxed text-[#8a8a8a]">
            {site.tagline}
          </p>
          <div className="mx-auto mt-8 w-full max-w-[420px]">
            <WaitlistForm />
          </div>
        </section>
      </div>

      {/* ============ DESKTOP hero: exactly one screen, Figma positions ============ */}
      <section className="relative z-10 max-md:hidden" style={{ ...heroVars, height: U(627) }}>
        <Header />

        <div className="absolute left-1/2 top-0" style={{ width: U(1302), height: U(708), transform: "translateX(-50%)" }}>
          {/* coins + logo gif: visible ring ~363 wide, centre y ~227 (Figma) */}
          <div className="absolute left-1/2" style={{ top: U(-21), width: U(420), height: U(420), transform: "translateX(-50%)" }}>
            <Image src={assets.logo} alt={`${site.name} logo`} fill sizes="420px" priority unoptimized className="object-contain" />
          </div>

          {/* headline: 40.7px, centre y 455 */}
          <h1
            className="absolute inset-x-0 text-center font-normal tracking-[-0.02em] text-white"
            style={{ top: U(433), fontSize: U(38.7), lineHeight: U(45) }}
          >
            {site.headline}
          </h1>

          {/* tagline: 14px / 21px line height, exactly 2 lines */}
          <p className="absolute inset-x-0 text-center text-[#8a8a8a]" style={{ top: U(489.5), fontSize: U(14), lineHeight: U(21) }}>
            {TAGLINE.map((line) => (
              <span key={line} className="block whitespace-nowrap">
                {line}
              </span>
            ))}
          </p>

          {/* form: starts at y 554, 410 wide */}
          <div className="absolute left-1/2" style={{ top: U(554), transform: "translateX(-50%)" }}>
            <WaitlistForm hero />
          </div>
        </div>

        <HeroArrow targetId="giveaway" />
      </section>

      <Giveaway />
      <GamePromo />
      <Footer />
    </main>
  );
}