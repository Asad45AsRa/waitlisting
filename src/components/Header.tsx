import Image from "next/image";
import { FaDiscord } from "react-icons/fa6";
import { RiTwitterXLine } from "react-icons/ri";
import SocialButton from "./SocialButton";
import { assets, site } from "@/config/site";

export default function Header() {
  return (
    <header className="relative z-10 flex items-center justify-between px-[7.5vw] pt-6 md:px-[5.5vw] md:pt-[1.75vw]">
      <Image
        src={assets.topLogo}
        alt={site.name}
        width={0}
        height={0}
        sizes="150px"
        priority
        className="h-auto w-[100px] md:w-[clamp(100px,7.9vw,150px)]"
      />

      <div className="flex items-center gap-2 md:gap-[clamp(8px,0.9vw,16px)]">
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