import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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