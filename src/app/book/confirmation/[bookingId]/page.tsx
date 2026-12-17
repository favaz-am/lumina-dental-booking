import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Stethoscope,
} from "lucide-react";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { getClinicProfile } from "@/lib/public-data";
import { formatTo12Hour } from "@/lib/slots";
import { buildWhatsAppBookingUrl } from "@/lib/booking-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Appointment Confirmed",
  robots: {
    index: false,
    follow: false,
  },
};

interface ConfirmationPageProps {
  params: Promise<{ bookingId: string }>;
}

export default async function ConfirmationPage({
  params,
}: ConfirmationPageProps) {
  const { bookingId } = await params;
  const normalizedId = bookingId.trim().toUpperCase();

  if (!/^LUM-\d{5,6}$/.test(normalizedId)) {
    notFound();
  }

  await connectDB();

  const [booking, clinic] = await Promise.all([
    Booking.findOne({ bookingId: normalizedId }).lean(),
    getClinicProfile(),
  ]);

  if (!booking) {
    notFound();
  }

  const whatsappUrl = buildWhatsAppBookingUrl({
    whatsappNumber: clinic.whatsappNumber,
    clinicName: clinic.clinicName,
    bookingId: booking.bookingId,
    serviceName: booking.serviceSnapshot.name,
    date: booking.date,
    startTime: booking.startTime,
    patientName: booking.patientName,
    price: booking.serviceSnapshot.price,
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        {/* Top Confirmation Banner */}
        <div className="bg-teal-600 px-6 py-8 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
            <CheckCircle2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">
            Appointment Request Received!
          </h1>
          <p className="mt-1 text-sm text-teal-100">
            Your slot is reserved. Send your details on WhatsApp for instant
            clinic confirmation.
          </p>

          <div className="mt-5 inline-flex flex-col items-center rounded-2xl bg-white/15 px-5 py-2.5 backdrop-blur-xs">
            <span className="text-[11px] font-semibold tracking-wider text-teal-100 uppercase">
              Booking ID
            </span>
            <span className="text-xl font-black tracking-widest text-white">
              {booking.bookingId}
            </span>
          </div>
        </div>

        {/* Receipt Details */}
        <div className="p-6 sm:p-8">
          <div className="space-y-4 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-sm">
            <div className="flex items-start justify-between gap-4">
              <span className="flex items-center gap-2 text-slate-500">
                <Stethoscope className="h-4 w-4 text-teal-600" />
                Treatment
              </span>
              <span className="text-right font-bold text-slate-900">
                {booking.serviceSnapshot.name}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-4 w-4 text-teal-600" />
                Date
              </span>
              <span className="font-semibold text-slate-900">
                {booking.date}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="flex items-center gap-2 text-slate-500">
                <Clock className="h-4 w-4 text-teal-600" />
                Time
              </span>
              <span className="font-semibold text-slate-900">
                {formatTo12Hour(booking.startTime)} –{" "}
                {formatTo12Hour(booking.endTime)} (
                {booking.serviceSnapshot.duration} min)
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="text-slate-500">Patient</span>
              <span className="font-semibold text-slate-900">
                {booking.patientName} ({booking.patientPhone})
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="text-slate-500">Status</span>
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800">
                {booking.status}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="text-slate-500">Estimated Clinic Fee</span>
              <span className="text-base font-extrabold text-slate-900">
                ₹{booking.serviceSnapshot.price.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Primary WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Send Confirmation on WhatsApp</span>
          </a>

          {/* Clinic Address */}
          <div className="mt-6 rounded-2xl border border-slate-200 p-4 text-xs text-slate-600">
            <p className="font-semibold text-slate-900">{clinic.clinicName}</p>
            <p className="mt-1 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              <span>
                {clinic.address}, {clinic.city}
              </span>
            </p>
            <p className="mt-1 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-teal-600" />
              <span>{clinic.phone}</span>
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-700"
            >
              <Home className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
            <Link
              href="/book"
              className="text-sm font-semibold text-teal-700 hover:underline"
            >
              Book Another Appointment →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}