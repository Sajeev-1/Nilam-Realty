import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/server";
import { toOwnerTypeLabel } from "@/lib/db/mappers";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { OwnerSidebar } from "@/components/layout/OwnerSidebar";

export const metadata: Metadata = {
  title: {
    default: "Owner Dashboard",
    template: "%s | Owner Dashboard | Nilam Realty Holdings",
  },
  description: "Manage your property listings with Nilam Realty Holdings.",
};

export default async function OwnerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Server-side auth check — never rely on client-side guards alone.
  const session = await getSessionProfile();
  if (!session?.profile) redirect("/login?redirect=/owner");

  return (
    <DashboardShell
      areaLabel="Owner Portal"
      sidebar={
        <OwnerSidebar
          name={session.profile.full_name}
          ownerType={toOwnerTypeLabel(session.profile.owner_type)}
          verified={session.profile.verification_status === "verified"}
        />
      }
    >
      {children}
    </DashboardShell>
  );
}
