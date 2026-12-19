import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarDays, Clock, ShieldCheck, Stethoscope } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { Service } from "@/models/Service";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";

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

  const [totalBookings, pendingBookings, confirmedBookings, activeServices] =
    await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ status: "PENDING" }),
      Booking.countDocuments({ status: "CONFIRMED" }),
      Service.countDocuments({ isActive: true }),
    ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authenticated Session
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Clinic Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <strong className="text-slate-900">{session.name}</strong>{" "}
            ({session.email})
          </p>
        </div>

        <AdminLogoutButton />
      </div>

      {/* Live Overview KPI Cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Bookings",
            value: totalBookings,
            icon: CalendarDays,
            accent: "text-slate-900",
          },
          {
            label: "Pending Review",
            value: pendingBookings,
            icon: Clock,
            accent: "text-amber-600",
          },
          {
            label: "Confirmed",
            value: confirmedBookings,
            icon: ShieldCheck,
            accent: "text-teal-600",
          },
          {
            label: "Active Treatments",
            value: activeServices,
            icon: Stethoscope,
            accent: "text-indigo-600",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                {stat.label}
              </p>
              <stat.icon className="h-4 w-4 text-slate-400" />
            </div>
            <p className={`mt-2 text-3xl font-extrabold ${stat.accent}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Day 6 Placeholder Banner */}
      <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-bold text-slate-900">
          JWT Auth & Route Protection Verified
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Next up (Day 6): Filterable Bookings Table, Service CRUD, and Clinic
          Hours + Blocked Dates management will plug right into this workspace.
        </p>
      </div>
    </div>
  );
}