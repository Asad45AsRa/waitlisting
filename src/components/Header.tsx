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

      <div className="flex items-center gap-2 md:gap-3">
        <SocialButton href={site.discordUrl} label="Discord">
          <FaDiscord className="h-5 w-5 md:h-6 md:w-6" />
        </SocialButton>
        <SocialButton href={site.xUrl} label="X">
          <RiTwitterXLine className="h-4 w-4 md:h-5 md:w-5" />
        </SocialButton>
      </div>
    </header>
  );
}