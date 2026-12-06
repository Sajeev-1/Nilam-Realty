import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PropertyPurpose } from "@/types/property";

type PriceDisplayProps = {
  price: number;
  purpose?: PropertyPurpose;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizes = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl",
};

export function PriceDisplay({
  price,
  purpose,
  size = "md",
  className,
}: PriceDisplayProps) {
  const monthly = purpose === "Rent" || purpose === "Lease";
  return (
    <p className={cn("font-bold tracking-tight text-navy-900 tabular-nums", sizes[size], className)}>
      {formatPrice(price)}
      {monthly && (
        <span className="ml-1 text-sm font-medium text-slate-500">/ month</span>
      )}
    </p>
  );
}
