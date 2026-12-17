import type { Metadata } from "next";
import { getActiveServices, getClinicProfile } from "@/lib/public-data";
import { BookingWizard } from "@/components/BookingWizard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Dental Appointment",
  description:
    "Choose your dental treatment, pick a live available time slot, and confirm your appointment at Lumina Dental Care without creating an account.",
};

interface BookPageProps {
  searchParams: Promise<{ service?: string }>;
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const { service } = await searchParams;
  const [services, clinic] = await Promise.all([
    getActiveServices(),
    getClinicProfile(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-bold tracking-wider text-teal-600 uppercase">
          Online Appointment Booking
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
          Book Your Dental Visit
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Real-time slots updated automatically. No signup required — get your
          Booking ID and WhatsApp confirmation link immediately.
        </p>
      </div>

      <BookingWizard
        services={services}
        clinic={clinic}
        initialServiceId={service}
      />
    </div>
  );
}