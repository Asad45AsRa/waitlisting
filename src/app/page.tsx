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
/** Size of the down-arrow image box (Figma units). Circle is ~1/3 of it; make bigger/smaller to match Figma. */
const ARROW_BOX = 150;
const heroVars = { ["--u" as string]: "calc(100vw / 1302)" } as React.CSSProperties;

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

      {/* ============ MOBILE hero (unchanged) ============ */}
      <div className="relative md:hidden">
        <Header />
        <section className="relative z-10 flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-6 pb-16 pt-6 text-center">
          <Image
            src={assets.logo}
            alt={`${site.name} logo`}
            width={0}
            height={0}
            sizes="260px"
            priority
            unoptimized
            className="h-auto w-[260px]"
          />
          <h1 className="mt-6 text-[9vw] font-normal leading-none tracking-[-0.02em] text-white">{site.headline}</h1>
          <p className="mt-4 max-w-[520px] text-[20px] text-[clamp(0.8rem,1.1vw,1.125rem)] leading-snug text-[#777]">{site.tagline}</p>
          <div className="mt-8 flex w-full justify-center">
            <WaitlistForm />
          </div>
        </section>
        {/* static down-arrow image: part of the hero, no click action, does not follow the scroll */}
        <div aria-hidden className="pointer-events-none absolute bottom-0 right-[-8px] z-20 h-[112px] w-[112px]">
          <Image src={assets.downArrow} alt="" fill sizes="112px" unoptimized className="object-contain" />
        </div>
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
            style={{ top: U(433), fontSize: U(40.7), lineHeight: U(45) }}
          >
            {site.headline}
          </h1>

          {/* tagline: 14px / 21px line height, exactly 2 lines */}
          <p className="absolute inset-x-0 text-center text-[#8a8a8a]" style={{ top: U(489.5), fontSize: U(15), lineHeight: U(21) }}>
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

        {/* down arrow image (public/images/downarraow): static, no link, no scroll. Centre x=1210, y=573. */}
        <div
          aria-hidden
          className="pointer-events-none absolute z-20"
          style={{ right: U(1302 - 1210 - ARROW_BOX / 2), top: U(573 - ARROW_BOX / 2), width: U(ARROW_BOX), height: U(ARROW_BOX) }}
        >
          <Image src={assets.downArrow} alt="" fill sizes="150px" unoptimized className="object-contain" />
        </div>
      </section>

      <Giveaway />
      <GamePromo />
      <Footer />
    </main>
  );
}