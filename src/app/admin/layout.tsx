import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/server";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AdminSidebar } from "@/components/layout/AdminSidebar";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Admin | Nilam Realty Holdings",
  },
  description: "Nilam Realty Holdings internal administration console.",
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Server-side auth + role check — the admin console is staff-only.
  const session = await getSessionProfile();
  if (!session) redirect("/login?mode=admin&redirect=/admin");
  if (session.profile?.role !== "admin") redirect("/owner");

  return (
    <DashboardShell
      areaLabel="Admin Console"
      sidebar={<AdminSidebar name={session.profile.full_name} />}
    >
      {children}
    </DashboardShell>
  );
}
