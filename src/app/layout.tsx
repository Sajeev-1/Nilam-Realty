import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Nilam Realty Holdings | Verified Properties in Sri Lanka",
    template: "%s | Nilam Realty Holdings",
  },
  description:
    "Nilam Realty Holdings helps buyers and owners discover verified lands, homes, commercial properties, and estates across Sri Lanka. Every inquiry is handled by our professional real estate team.",
  keywords: [
    "Sri Lanka real estate",
    "land for sale Sri Lanka",
    "houses for sale Colombo",
    "Nilam Realty Holdings",
    "verified properties",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-dvh bg-white font-sans text-slate-800 antialiased">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
