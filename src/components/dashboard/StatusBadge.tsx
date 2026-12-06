import { Badge, type BadgeProps } from "@/components/ui/Badge";

const statusVariantMap: Record<string, BadgeProps["variant"]> = {
  // Listing statuses
  Draft: "slate",
  "Pending Review": "amber",
  Published: "emerald",
  Rejected: "rose",
  Sold: "navy",
  Rented: "violet",
  Archived: "slate",
  // Inquiry statuses
  New: "sky",
  Contacted: "navy",
  "Viewing Scheduled": "gold",
  Negotiating: "amber",
  Closed: "emerald",
  Lost: "rose",
  // Verification statuses
  Verified: "emerald",
  Pending: "amber",
  Unverified: "slate",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={statusVariantMap[status] ?? "slate"}>{status}</Badge>;
}
