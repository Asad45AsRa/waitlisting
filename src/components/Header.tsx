import Image from "next/image";
import Link from "next/link";
import { FaDiscord } from "react-icons/fa6";
import { RiTwitterXLine } from "react-icons/ri";
import { FiArrowRight } from "react-icons/fi";
import SocialButton from "./SocialButton";
import { assets, site } from "@/config/site";

/** Figma header (frame 1302 x 708): side margin 72, top 23, button 173x39, social 40x40, gap 12. */
const heroVars = { ["--u" as string]: "min(calc(100vw / 1302), calc(100vh / 708))" } as React.CSSProperties;

export default function Header() {
  return (
    <header
      style={heroVars}
      className="relative z-10 flex items-center justify-between px-[7.5vw] pt-6 md:items-start md:px-[calc(var(--u)*72)] md:pt-[calc(var(--u)*23)]"
    >
      <Link href="/">
        <Image
          src={assets.topLogo}
          alt={site.name}
          width={0}
          height={0}
          sizes="150px"
          priority
          className="h-auto w-[100px] md:w-[calc(var(--u)*103)]"
        />
      </Link>

      <div className="flex items-center gap-2 md:gap-[calc(var(--u)*12)]">
        <Link
          href="/leaderboard"
          className="flex h-10 items-center gap-2 bg-white px-3 text-[12px] text-black md:h-[calc(var(--u)*39)] md:gap-[calc(var(--u)*7)] md:px-[calc(var(--u)*25)] md:text-[length:calc(var(--u)*14)]"
        >
          {/* max-sm:hidden = visible by default, hidden only on small phones */}
          <span className="max-sm:hidden">View Leaderboard</span>
          <span className="sm:hidden">Leaderboard</span>
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black text-white md:h-[calc(var(--u)*16)] md:w-[calc(var(--u)*16)]">
            <FiArrowRight className="h-2.5 w-2.5 md:h-[calc(var(--u)*10)] md:w-[calc(var(--u)*10)]" />
          </span>
        </Link>
        <SocialButton href={site.discordUrl} label="Discord">
          <FaDiscord className="h-[1em] w-[1em]" />
        </SocialButton>
        <SocialButton href={site.xUrl} label="X">
          <RiTwitterXLine className="h-[0.8em] w-[0.8em]" />
        </SocialButton>
      </div>
    </header>
  );
}