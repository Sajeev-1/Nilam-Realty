export const COMPANY = {
  name: "Nilam Realty Holdings",
  tagline: "Turning Property Dreams Into Realty",
  phone: "+94 77 861 8692",
  phoneHref: "tel:+94778618692",
  whatsapp: "+94 77 861 8692",
  whatsappHref: "https://wa.me/94778618692",
  email: "hello@nilamrealty.lk",
  emailHref: "mailto:hello@nilamrealty.lk",
  location: "Colombo, Sri Lanka",
  address: "No. 42, Galle Road, Colombo 03, Sri Lanka",
  hours: [
    { days: "Monday – Friday", time: "9.00 AM – 6.00 PM" },
    { days: "Saturday", time: "9.00 AM – 1.00 PM" },
    { days: "Sunday & Poya Days", time: "Closed" },
  ],
} as const;

export const PRIVACY_NOTE =
  "Owner contact details are protected. All public inquiries are managed by Nilam Realty Holdings.";

/* Featured Listing (UI demo — mock payment details only, no real payments) */
export const FEATURED_LISTING_FEE = 1000;
export const FEATURED_LISTING_FEE_LABEL = "Rs. 1,000";
export const FEATURED_LISTING_WHATSAPP = COMPANY.whatsapp;
export const FEATURED_LISTING_WHATSAPP_LINK = COMPANY.whatsappHref;
export const FEATURED_LISTING_VERIFICATION_TIME = "Within 24 hours";

export const FEATURED_LISTING_PAYMENT_DETAILS = {
  accountName: "Nilam Realty Holdings",
  bankName: "Commercial Bank",
  branch: "Colombo",
  accountNumber: "1234567890",
  paymentReferencePrefix: "NRH-FEATURED",
} as const;

export const FEATURED_LISTING_BENEFITS = [
  "Top placement in property search results",
  "Homepage Featured Properties section",
  "Premium “Featured” badge on listing cards",
  "More buyer attention",
  "Priority review by Nilam Realty Holdings team",
] as const;

/** Prefilled WhatsApp text owners send after paying the featured fee. */
export function featuredWhatsAppMessage(reference: string) {
  return `Hello Nilam Realty Holdings, I have paid Rs. 1,000 for Featured Listing activation. Property reference: ${reference}. I will send the payment screenshot here.`;
}

export const FEATURED_LISTING_STEPS = [
  "Deposit Rs. 1,000 to our bank account or via mobile payment.",
  "Take a screenshot of the payment confirmation.",
  "Send the screenshot to Nilam Realty Holdings on WhatsApp.",
  "Your listing will be marked as Featured within 24 hours of payment verification.",
] as const;

export const DISTRICTS = [
  "Ampara",
  "Anuradhapura",
  "Badulla",
  "Batticaloa",
  "Colombo",
  "Galle",
  "Gampaha",
  "Hambantota",
  "Jaffna",
  "Kalutara",
  "Kandy",
  "Kegalle",
  "Kilinochchi",
  "Kurunegala",
  "Mannar",
  "Matale",
  "Matara",
  "Monaragala",
  "Mullaitivu",
  "Nuwara Eliya",
  "Polonnaruwa",
  "Puttalam",
  "Ratnapura",
  "Trincomalee",
  "Vavuniya",
] as const;

export const CITIES = [
  "Colombo 05",
  "Battaramulla",
  "Piliyandala",
  "Kottawa",
  "Homagama",
  "Malabe",
  "Kadawatha",
  "Maharagama",
  "Rajagiriya",
  "Dehiwala",
  "Mount Lavinia",
  "Negombo",
  "Kandy",
  "Galle",
  "Nuwara Eliya",
  "Kurunegala",
  "Matara",
  "Ella",
  "Jaffna",
  "Gampaha",
] as const;

export const PROPERTY_TYPES = [
  "Land",
  "House",
  "Apartment",
  "Villa",
  "Commercial",
  "Estate",
  "Beachfront Property",
  "Tea Estate Land",
  "Investment Property",
] as const;

export const PROPERTY_PURPOSES = ["Sale", "Rent", "Lease"] as const;

export const AMENITY_OPTIONS = [
  "Electricity",
  "Water",
  "Boundary wall",
  "Gated access",
  "Garden",
  "Servant room",
  "Hot water",
  "AC",
  "Internet",
  "Main road access",
  "Mountain view",
  "Sea view",
] as const;

export const BUDGET_RANGES = [
  { label: "Any budget", min: 0, max: Infinity },
  { label: "Under Rs. 10M", min: 0, max: 10_000_000 },
  { label: "Rs. 10M – 25M", min: 10_000_000, max: 25_000_000 },
  { label: "Rs. 25M – 50M", min: 25_000_000, max: 50_000_000 },
  { label: "Rs. 50M – 100M", min: 50_000_000, max: 100_000_000 },
  { label: "Over Rs. 100M", min: 100_000_000, max: Infinity },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties" },
  { label: "List Your Property", href: "/list-your-property" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;
