/** Format a rupee amount in full: Rs. 18,500,000 */
export function formatPrice(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-LK")}`;
}

/** Format a rupee amount compactly: Rs. 18.5M / Rs. 2.4B / Rs. 850K */
export function formatPriceCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `Rs. ${trimZero((amount / 1_000_000_000).toFixed(1))}B`;
  }
  if (amount >= 1_000_000) {
    return `Rs. ${trimZero((amount / 1_000_000).toFixed(1))}M`;
  }
  if (amount >= 1_000) {
    return `Rs. ${trimZero((amount / 1_000).toFixed(0))}K`;
  }
  return `Rs. ${amount}`;
}

function trimZero(value: string): string {
  return value.endsWith(".0") ? value.slice(0, -2) : value;
}

/** Format an ISO date string: 10 Jan 2026 */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Relative label for dashboards: "3 days ago" */
export function formatRelative(iso: string, now = new Date("2026-07-05")): string {
  const then = new Date(iso);
  const days = Math.max(0, Math.floor((now.getTime() - then.getTime()) / 86_400_000));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? "s" : ""} ago`;
}

/** Land size label: "12.5 Perches" / "2 Acres" */
export function formatLandSize(size: number | null, unit: string): string {
  if (size == null) return "—";
  return `${size} ${unit}`;
}
