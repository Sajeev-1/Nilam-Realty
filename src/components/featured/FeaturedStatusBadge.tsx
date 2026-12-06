import { Star } from "lucide-react";
import type { FeaturedStatus } from "@/types/property";
import { Badge, type BadgeProps } from "@/components/ui/Badge";

const variantMap: Record<FeaturedStatus, BadgeProps["variant"]> = {
  "Not Featured": "slate",
  "Featured Requested": "sky",
  "Payment Pending": "amber",
  "Payment Sent": "sky",
  "Under Review": "violet",
  "Featured Active": "solid-gold",
  "Featured Rejected": "rose",
  "Featured Expired": "slate",
};

export function FeaturedStatusBadge({ status }: { status: FeaturedStatus }) {
  if (status === "Featured Active") {
    return (
      <Badge
        variant="solid-gold"
        className="ring-1 ring-gold-300/70 transition-shadow hover:shadow-[0_0_14px_rgba(213,145,47,0.45)]"
      >
        <Star aria-hidden />
        Featured Active
      </Badge>
    );
  }
  return <Badge variant={variantMap[status]}>{status}</Badge>;
}
