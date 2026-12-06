export type InquiryStatus =
  | "New"
  | "Contacted"
  | "Viewing Scheduled"
  | "Negotiating"
  | "Closed"
  | "Lost";

export interface Inquiry {
  id: string;
  propertyId: string;
  buyerName: string;
  buyerPhone: string;
  buyerWhatsapp: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  assignedTo: string;
}
