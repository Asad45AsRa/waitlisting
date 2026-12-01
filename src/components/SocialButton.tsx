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
      className="flex h-10 w-10 items-center justify-center border-[0.64px] border-[#2e2e2e] bg-[#232323]/40 text-[20px] text-[#8b8b8b]  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60 md:h-[clamp(36px,3vw,56px)] md:w-[clamp(36px,3vw,56px)] md:text-[clamp(20px,1.65vw,31px)]"
    >
      {children}
    </a>
  );
}