import type { CSSProperties } from "react";
import { site } from "@/config/site";

/**
 * Images live in /public/images : giv1 (hourglass), giv2 (X), giv3 (trophy), giv4 (gift), give0 (arrow between cards).
 * If your files are .webp/.svg/.jpg, change EXT only.
 */
const EXT = "png";
const IMG = (name: string) => `/images/${name}.${EXT}`;

/** `size` = image box in Figma units (1 unit = 1px on the 1302 wide design). Tune one icon here if it looks big/small. */
const steps = [
  { img: IMG("giv1"), size: 119, title: "Join the Waitlist", lines: ["Enter your email to sign up."] },
  { img: IMG("giv2"), size: 93, title: "Follow Us on X", lines: [`Follow ${site.xHandle} on X.`] },
  { img: IMG("giv3"), size: 135, title: "Finish in the Daily Top 3", lines: ["Play the game and rank in the daily top 3", "to secure a $10K Perpeye account."] },
  { img: IMG("giv4"), size: 118, title: "Claim Your $10K Account", lines: ["Finish among the day’s top 3 eligible players", "to claim your trading account after launch."] },
];

/* Desktop (lg+): Figma values. 1 unit = 1px at 1302px wide, scaled with the screen width (max 1.25x). */
const G = (n: number) => `calc(var(--g) * ${n})`;
const vars = { ["--g" as string]: "min(calc(100vw / 1302), 1.25px)" } as CSSProperties;

/** Glow diameter on desktop (Figma units). Must stay below the card width (279) so it fades out INSIDE the card. */
const GLOW_SIZE = 200;
/** `closest-side` => the gradient reaches 0 opacity exactly at the circle's edge, so nothing is cut off or leaks. */
const GLOW_ICON = "radial-gradient(closest-side, rgba(184,156,90,0.34) 0%, rgba(184,156,90,0.16) 45%, rgba(184,156,90,0.075) 64%, rgba(184,156,90,0.02) 82%, rgba(184,156,90,0) 100%)";
const GLOW = "radial-gradient(closest-side, rgba(184,156,90,0.18) 0%, rgba(184,156,90,0) 100%)";

export default function Giveaway() {
  return (
    <section id="giveaway" className="relative z-10">
      {/* ================= DESKTOP (Figma) ================= */}
      <div className="max-lg:hidden" style={{ ...vars, paddingTop: G(83), paddingBottom: G(80) }}>
        <p className="text-center text-[#b89c5a]/70" style={{ fontSize: G(14), lineHeight: G(20) }}>
          $1M Trading Account Giveaway
        </p>
        <h2
          className="text-center font-normal tracking-[-0.02em] text-white"
          style={{ marginTop: G(8.5), fontSize: G(38.7), lineHeight: G(43) }}
        >
          Finish In The Daily Top 3.
          <br />
          Secure A $10K Perpeye Account.
        </h2>

        <ol className="mx-auto flex" style={{ marginTop: G(38.5), width: G(1161), gap: G(15) }}>
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="relative flex-none border border-[#242424] bg-[#171717]"
              style={{ width: G(279), height: G(255) }}
            >
              {/*
                CLIP LAYER: glow + icon live inside this box with overflow-hidden,
                so nothing can ever spill outside the card border.
                (The arrow is outside this layer on purpose, it sits in the gap between cards.)
              */}
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                {/* soft gold glow, centered on the icon, fades to 0 before the card edges */}
                <span
                  className="absolute left-1/2"
                  style={{
                    top: G(84 - GLOW_SIZE / 2),
                    width: G(GLOW_SIZE),
                    height: G(GLOW_SIZE),
                    transform: "translateX(-50%)",
                    background: GLOW_ICON,
                  }}
                />

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.img}
                  alt=""
                  draggable={false}
                  className="absolute left-1/2 select-none object-contain"
                  style={{ top: G(82 - s.size / 2), width: G(s.size), height: G(s.size), transform: "translateX(-50%)" }}
                />
              </div>

              <h3
                className="absolute inset-x-0 text-center font-normal tracking-[-0.01em] text-white"
                style={{ top: G(163), fontSize: G(21.5), lineHeight: G(28) }}
              >
                {s.title}
              </h3>
              <p
                className="absolute left-1/2 text-center text-[#8a8a8a]"
                style={{ top: G(197), width: G(270), fontSize: G(11.5), lineHeight: G(18), transform: "translateX(-50%)" }}
              >
                {s.lines.map((l) => (
                  <span key={l} className="block whitespace-nowrap">
                    {l}
                  </span>
                ))}
              </p>

              {/* arrow in the middle of the gap (38.45 circle) */}
              {i < steps.length - 1 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/images/give0.svg"
                  alt=""
                  draggable={false}
                  className="absolute z-10 select-none"
                  style={{ right: G(-26.7), top: "50%", width: G(38.45), height: G(38.45), transform: "translateY(-50%)" }}
                />
              )}
            </li>
          ))}
        </ol>
      </div>

      {/* ================= MOBILE / TABLET ================= */}
      <div className="px-5 py-16 text-center lg:hidden">
        <p className="text-[14px] text-[#b89c5a]">$1M Trading Account Giveaway</p>
        <h2 className="mt-3 text-[clamp(1.75rem,7.4vw,2.75rem)] font-normal leading-[1.08] tracking-[-0.02em]">
          Finish In The Daily Top 3.
          <br />
          Secure A $10K Perpeye Account.
        </h2>

        <ol className="mx-auto mt-10 grid max-w-[640px] gap-4 sm:grid-cols-2">
          {steps.map((s) => (
            <li key={s.title} className="relative overflow-hidden border border-[#242424] bg-[#151515] px-6 pb-8 pt-7">
              <span
                aria-hidden
                className="absolute left-1/2 top-[10px] h-[155px] w-[155px] -translate-x-1/2"
                style={{ background: GLOW }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.img}
                alt=""
                draggable={false}
                className="relative mx-auto block select-none object-contain"
                style={{ width: Math.round(s.size * 0.9), height: Math.round(s.size * 0.9) }}
              />
              <h3 className="relative mt-5 text-[22px] font-normal leading-tight tracking-[-0.01em]">{s.title}</h3>
              <p className="relative mx-auto mt-2 max-w-[260px] text-[14px] leading-[1.4] text-[#8a8a8a]">{s.lines.join(" ")}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}