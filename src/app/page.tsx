import Image from "next/image";
import Header from "@/components/Header";
import { assets, site } from "@/config/site";

export default function Page() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-page">
      {/* Light rays: full width at its natural ratio on desktop, cropped on mobile */}
      <div
        aria-hidden
        className="fade-bottom pointer-events-none absolute inset-x-0 top-0"
      >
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

      <Header />

      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-16 pt-6 text-center">
        {/* Logo block is unchanged */}
        <Image
          src={assets.logo}
          alt={`${site.name} logo`}
          width={0}
          height={0}
          sizes="(max-width: 768px) 260px, 400px"
          priority
          unoptimized
          className="h-auto w-[260px] md:w-[clamp(300px,22vw,400px)]"
        />

        <h1 className="mt-6 text-[12.5vw] font-normal leading-none tracking-[-0.02em] text-white md:mt-10 md:text-[clamp(2.5rem,6vw,7.5rem)]">
          Coming Soon...
        </h1>

        <p className="mt-4 text-[clamp(0.8rem,1.1vw,1.125rem)] text-[#777] md:mt-6">
          {site.tagline}
        </p>
      </section>
    </main>
  );
}