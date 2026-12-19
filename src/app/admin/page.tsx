import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Service } from "@/models/Service";
import { BusinessHours } from "@/models/BusinessHours";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  AdminBooking,
  AdminClinicHours,
  AdminService,
} from "@/components/admin/types";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  await connectDB();

  const [bookingDocs, serviceDocs, clinicDoc] = await Promise.all([
    Booking.find().sort({ date: -1, startTime: -1, createdAt: -1 }).lean(),
    Service.find().sort({ isActive: -1, category: 1, price: 1 }).lean(),
    BusinessHours.findOne().lean(),
  ]);

  const initialBookings: AdminBooking[] = bookingDocs.map((b) => ({
    _id: String(b._id),
    bookingId: b.bookingId,
    serviceSnapshot: {
      name: b.serviceSnapshot.name,
      slug: b.serviceSnapshot.slug,
      duration: b.serviceSnapshot.duration,
      price: b.serviceSnapshot.price,
    },
    patientName: b.patientName,
    patientPhone: b.patientPhone,
    patientEmail: b.patientEmail || "",
    isNewPatient: b.isNewPatient,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime,
    status: b.status,
    notes: b.notes || "",
    createdAt: b.createdAt.toISOString(),
  }));

  const initialServices: AdminService[] = serviceDocs.map((s) => ({
    _id: String(s._id),
    name: s.name,
    slug: s.slug,
    category: s.category,
    description: s.description || "",
    seoDescription: s.seoDescription || "",
    duration: s.duration,
    price: s.price,
    isActive: s.isActive,
  }));

  const initialClinic: AdminClinicHours = clinicDoc
    ? {
        clinicName: clinicDoc.clinicName,
        tagline: clinicDoc.tagline || "",
        address: clinicDoc.address || "",
        city: clinicDoc.city || "",
        phone: clinicDoc.phone || "",
        whatsappNumber: clinicDoc.whatsappNumber,
        slotInterval: clinicDoc.slotInterval,
        weeklySchedule: clinicDoc.weeklySchedule.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          isOpen: d.isOpen,
          openTime: d.openTime,
          closeTime: d.closeTime,
          breakStart: d.breakStart || "",
          breakEnd: d.breakEnd || "",
        })),
        blockedDates: clinicDoc.blockedDates.map((b) => ({
          date: b.date,
          reason: b.reason || "Clinic Holiday",
        })),
      }
    : {
        clinicName: "Lumina Dental Care",
        tagline: "Modern Preventive & Cosmetic Dentistry",
        address: "",
        city: "",
        phone: "+91 98765 43210",
        whatsappNumber: "919876543210",
        slotInterval: 30,
        weeklySchedule: [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => ({
          dayOfWeek,
          isOpen: dayOfWeek !== 0,
          openTime: "09:00",
          closeTime: "19:00",
          breakStart: "13:00",
          breakEnd: "14:00",
        })),
        blockedDates: [],
      };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Clinic Management Console
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as{" "}
            <strong className="text-slate-900">{session.name}</strong> (
            {session.email})
          </p>
        </div>

        <AdminLogoutButton />
      </div>

      <AdminDashboardClient
        initialBookings={initialBookings}
        initialServices={initialServices}
        initialClinic={initialClinic}
      />
    </div>
  );
}