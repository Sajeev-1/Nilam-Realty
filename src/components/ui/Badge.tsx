import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        navy: "bg-navy-100 text-navy-800",
        gold: "bg-gold-100 text-gold-800",
        emerald: "bg-emerald-100 text-emerald-800",
        amber: "bg-amber-100 text-amber-800",
        rose: "bg-rose-100 text-rose-800",
        slate: "bg-slate-100 text-slate-700",
        sky: "bg-sky-100 text-sky-800",
        violet: "bg-violet-100 text-violet-800",
        "solid-gold": "bg-gold-500 text-navy-950 shadow-sm",
        "solid-navy": "bg-navy-800 text-white shadow-sm",
        "solid-emerald": "bg-emerald-600 text-white shadow-sm",
      },
    },
    defaultVariants: {
      variant: "slate",
    },
  }
);

export type BadgeProps = React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
