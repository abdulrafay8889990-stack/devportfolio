"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { useMagneticButton } from "@/lib/motion/hooks";

type Variant = "primary" | "light" | "ghost-dark" | "ghost-light" | "plum";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2.5 rounded-full font-medium tracking-[-0.01em] whitespace-nowrap select-none " +
  "transition-[background-color,color,box-shadow,border-color,translate,scale] duration-200 ease-[var(--ease-premium)] " +
  "hover:-translate-y-[1.5px] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const sizes = {
  md: "h-12 px-6 text-[15px]",
  sm: "h-10 px-4.5 text-sm",
  lg: "h-14 px-7 text-base",
} as const;

const variants: Record<Variant, string> = {
  primary: "bg-gradient-primary text-white shadow-[0_14px_34px_-16px_rgba(20,20,23,0.68)] hover:shadow-[0_18px_38px_-16px_color-mix(in_srgb,var(--color-plum-700)_54%,transparent)]",
  plum: "bg-gradient-primary text-white shadow-[0_14px_34px_-16px_rgba(20,20,23,0.68)] hover:shadow-[0_18px_38px_-16px_color-mix(in_srgb,var(--color-plum-700)_54%,transparent)]",
  light: "bg-white text-ink shadow-[0_10px_30px_-14px_rgba(0,0,0,0.5)] hover:bg-offwhite",
  "ghost-dark": "border border-white/15 text-white hover:border-white/30 hover:bg-white/[0.06]",
  "ghost-light": "border border-purple-500/45 bg-white text-ink hover:border-purple-500 hover:bg-mist",
};

type Common = {
  children: ReactNode;
  variant?: Variant;
  size?: keyof typeof sizes;
  icon?: "arrow" | "external" | "none" | ReactNode;
  className?: string;
  magnetic?: boolean;
};

function Icon({ icon }: { icon: Common["icon"] }) {
  if (icon === "none") return null;
  if (icon === "arrow" || icon === undefined)
    return <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />;
  if (icon === "external")
    return (
      <ArrowUpRight
        aria-hidden
        className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
      />
    );
  return <>{icon}</>;
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  size = "md",
  icon,
  className = "",
  magnetic = true,
  external,
  download,
  ...rest
}: Common & { href: string; external?: boolean; download?: boolean | string; "aria-label"?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagneticButton(ref, magnetic ? 3 : 0);
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (external || download || /^(https?:|mailto:|tel:)/.test(href) || href.endsWith(".pdf")) {
    return (
      <a
        ref={ref}
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: typeof download === "string" ? download : "" } : {})}
        {...rest}
      >
        <span>{children}</span>
        <Icon icon={icon ?? (external ? "external" : "arrow")} />
      </a>
    );
  }
  return (
    <TransitionLink ref={ref} href={href} className={cls} {...rest}>
      <span>{children}</span>
      <Icon icon={icon} />
    </TransitionLink>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon = "none",
  className = "",
  magnetic = false,
  ...rest
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement>(null);
  useMagneticButton(ref, magnetic ? 3 : 0);
  return (
    <button ref={ref} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      <span>{children}</span>
      <Icon icon={icon} />
    </button>
  );
}
