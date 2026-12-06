export type OwnerType = "Individual Owner" | "Company" | "Estate Owner";

export type VerificationStatus = "Verified" | "Pending" | "Unverified";

export interface Owner {
  id: string;
  name: string;
  type: OwnerType;
  phone: string;
  email: string;
  district: string;
  verificationStatus: VerificationStatus;
  listingCount: number;
  joinedAt: string;
  lastActivity: string;
}
