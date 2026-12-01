type Props = {
  href: string;
  label: string;
  children: React.ReactNode;
};

export default function SocialButton({ href, label, children }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.06] text-[#8b8b8b] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 md:h-[clamp(36px,3vw,56px)] md:w-[clamp(36px,3vw,56px)] md:rounded-lg"
    >
      {children}
    </a>
  );
}