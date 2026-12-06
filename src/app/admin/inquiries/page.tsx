import type { Metadata } from "next";
import { fetchAdminInquiries, fetchAdminProperties } from "@/lib/db/admin";
import { toInquiryStatusLabel } from "@/lib/db/mappers";
import {
  AdminInquiriesClient,
  type AdminInquiryRow,
} from "@/components/dashboard/AdminInquiriesClient";

export const metadata: Metadata = {
  title: "Inquiries & Leads",
};

export default async function AdminInquiriesPage() {
  const [inquiries, { properties }] = await Promise.all([
    fetchAdminInquiries(),
    fetchAdminProperties(),
  ]);

  const propertiesById = new Map(properties.map((p) => [p.id, p]));

  const rows: AdminInquiryRow[] = inquiries.map((i) => {
    const property = i.property_id ? propertiesById.get(i.property_id) : undefined;
    return {
      id: i.id,
      buyerName: i.buyer_name,
      buyerPhone: i.buyer_phone,
      buyerWhatsapp: i.buyer_whatsapp,
      buyerEmail: i.buyer_email,
      message: i.message,
      statusLabel: toInquiryStatusLabel(i.status),
      adminNotes: i.admin_notes,
      preferredViewingDate: i.preferred_viewing_date,
      createdAt: i.created_at,
      propertyTitle: property?.title ?? (i.property_id ? "—" : "General inquiry"),
      propertyPriceLabel: property?.price_label ?? null,
      propertyCity: property?.city ?? null,
      propertyDistrict: property?.district ?? null,
    };
  });

  return <AdminInquiriesClient rows={rows} />;
}
