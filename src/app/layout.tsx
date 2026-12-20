import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

function getSiteUrl(): URL {
  const fallback = "https://lumina-dental-booking.vercel.app";
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return new URL(fallback);

  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(normalized);
  } catch {
    return new URL(fallback);
  }
}

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "Lumina Dental Care | Online Dental Appointment Booking in Kozhikode",
    template: "%s | Lumina Dental Care",
  },
  description:
    "Book dental consultations, ultrasonic scaling, painless root canal treatment, and teeth whitening online in seconds at Lumina Dental Care, Kozhikode.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Lumina Dental Care",
    title: "Lumina Dental Care | Modern Dental Clinic in Kozhikode",
    description:
      "Instant zero-login dental appointment booking with real-time slot availability and WhatsApp confirmation.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} min-h-screen antialiased`}>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}