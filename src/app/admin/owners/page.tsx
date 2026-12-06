import type { Metadata } from "next";
import { fetchAdminOwners, fetchAdminProperties } from "@/lib/db/admin";
import {
  toOwnerTypeLabel,
  toStatusLabel,
  toVerificationLabel,
} from "@/lib/db/mappers";
import {
  AdminOwnersClient,
  type AdminOwnerRow,
} from "@/components/dashboard/AdminOwnersClient";

export const metadata: Metadata = {
  title: "Owner Management",
};

export default async function AdminOwnersPage() {
  const [owners, { properties }] = await Promise.all([
    fetchAdminOwners(),
    fetchAdminProperties(),
  ]);

  const rows: AdminOwnerRow[] = owners.map((o) => {
    const listings = properties.filter((p) => p.owner_id === o.id);
    return {
      id: o.id,
      name: o.full_name,
      typeLabel: toOwnerTypeLabel(o.owner_type),
      phone: o.phone,
      email: o.email,
      district: o.district,
      verificationLabel: toVerificationLabel(o.verification_status),
      verified: o.verification_status === "verified",
      joinedAt: o.created_at,
      lastActivity: o.updated_at,
      listings: listings.map((p) => ({
        id: p.id,
        title: p.title,
        statusLabel: toStatusLabel(p.status),
        createdAt: p.created_at,
      })),
    };
  });

  return <AdminOwnersClient rows={rows} />;
}
