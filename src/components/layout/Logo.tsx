import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type LogoProps = {
  /** Wraps the logo in a white chip so it sits well on dark surfaces. */
  onDark?: boolean;
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
};

const sizes = { sm: 40, md: 52, lg: 72 };

export function Logo({ onDark = false, size = "md", href = "/", className }: LogoProps) {
  const px = sizes[size];
  return (
    <Link
      href={href}
      aria-label="Nilam Realty Holdings — home"
      className={cn("inline-flex items-center gap-3", className)}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden rounded-xl",
          onDark && "bg-white shadow-sm"
        )}
        style={{ width: px, height: px }}
      >
        <Image
          src="/images/nilam-logo.png"
          alt="Nilam Realty Holdings logo"
          width={px}
          height={px}
          className="size-full scale-125 object-contain"
          priority
        />
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            "block font-display text-base font-bold tracking-tight",
            onDark ? "text-white" : "text-navy-800",
            size === "sm" && "text-sm"
          )}
        >
          Nilam Realty
        </span>
        <span
          className={cn(
            "block text-[10px] font-semibold tracking-[0.25em] uppercase",
            onDark ? "text-gold-300" : "text-gold-600"
          )}
        >
          Holdings
        </span>
      </span>
    </Link>
  );
}
