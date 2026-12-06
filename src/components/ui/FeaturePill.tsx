import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FeaturePillProps = {
  icon?: LucideIcon;
  label: string;
  className?: string;
};

export function FeaturePill({ icon: Icon, label, className }: FeaturePillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700",
        className
      )}
    >
      {Icon && <Icon className="size-3.5 text-navy-600" aria-hidden />}
      {label}
    </span>
  );
}
