export type PropertyType =
  | "Land"
  | "House"
  | "Apartment"
  | "Villa"
  | "Commercial"
  | "Estate"
  | "Beachfront Property"
  | "Tea Estate Land"
  | "Investment Property";

export type PropertyPurpose = "Sale" | "Rent" | "Lease";

export type PropertyStatus =
  | "Draft"
  | "Pending Review"
  | "Published"
  | "Rejected"
  | "Sold"
  | "Rented"
  | "Archived";

export type LandUnit = "Perches" | "Acres";

/** UI-demo lifecycle of the paid Featured Listing upgrade. */
export type FeaturedStatus =
  | "Not Featured"
  | "Featured Requested"
  | "Payment Pending"
  | "Payment Sent"
  | "Under Review"
  | "Featured Active"
  | "Featured Rejected"
  | "Featured Expired";

export type FeaturedPaymentMethod = "Bank Deposit" | "Mobile Payment";

export interface LegalChecklist {
  deedAvailable: boolean;
  surveyPlanAvailable: boolean;
  clearTitle: boolean;
  roadAccess: boolean;
  electricity: boolean;
  water: boolean;
  bankLoanEligible: boolean;
}

export interface NearbyPlace {
  name: string;
  distance: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  price: number;
  priceLabel: string;
  district: string;
  city: string;
  addressSummary: string;
  landSize: number | null;
  landUnit: LandUnit;
  bedrooms: number | null;
  bathrooms: number | null;
  parking: number | null;
  roadAccess: string;
  images: string[];
  description: string;
  features: string[];
  amenities: string[];
  legalChecklist: LegalChecklist;
  nearbyPlaces: NearbyPlace[];
  ownerId: string;
  status: PropertyStatus;
  rejectionReason?: string | null;
  isFeatured: boolean;
  featuredStatus: FeaturedStatus;
  featuredRequestedAt?: string;
  featuredActivatedAt?: string;
  featuredExpiresAt?: string;
  featuredPaymentReference?: string;
  featuredPaymentMethod?: FeaturedPaymentMethod | null;
  featuredPaymentScreenshotSent?: boolean;
  isVerified: boolean;
  createdAt: string;
  views: number;
  inquiryCount: number;
}
