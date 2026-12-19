"use client";

import { useState } from "react";
import {
  CalendarDays,
  Clock,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
} from "lucide-react";
import type { AdminBooking, AdminClinicHours, AdminService } from "./types";
import { BookingsTab } from "./BookingsTab";
import { ServicesTab } from "./ServicesTab";
import { HoursTab } from "./HoursTab";

interface AdminDashboardClientProps {
  initialBookings: AdminBooking[];
  initialServices: AdminService[];
  initialClinic: AdminClinicHours;
}

type ActiveTab = "bookings" | "services" | "hours";

export function AdminDashboardClient({
  initialBookings,
  initialServices,
  initialClinic,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("bookings");
  const [bookings, setBookings] = useState<AdminBooking[]>(initialBookings);
  const [services, setServices] = useState<AdminService[]>(initialServices);
  const [clinic, setClinic] = useState<AdminClinicHours>(initialClinic);

  const pendingCount = bookings.filter((b) => b.status === "PENDING").length;
  const confirmedCount = bookings.filter((b) => b.status === "CONFIRMED").length;
  const activeServicesCount = services.filter((s) => s.isActive).length;

  return (
    <div className="mt-8 space-y-6">
      {/* Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Bookings",
            value: bookings.length,
            icon: CalendarDays,
            accent: "text-slate-900",
          },
          {
            label: "Pending Review",
            value: pendingCount,
            icon: Clock,
            accent: "text-amber-600",
          },
          {
            label: "Confirmed",
            value: confirmedCount,
            icon: ShieldCheck,
            accent: "text-teal-600",
          },
          {
            label: "Active Treatments",
            value: activeServicesCount,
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          {
            id: "bookings" as const,
            label: "Appointments",
            icon: CalendarDays,
            badge: bookings.length,
          },
          {
            id: "services" as const,
            label: "Treatments (CRUD)",
            icon: Stethoscope,
            badge: services.length,
          },
          {
            id: "hours" as const,
            label: "Clinic Hours & Holidays",
            icon: SlidersHorizontal,
            badge: clinic.blockedDates.length,
          },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Workspace Panel */}
      {activeTab === "bookings" && (
        <BookingsTab
          bookings={bookings}
          clinicName={clinic.clinicName}
          onBookingsChange={setBookings}
        />
      )}

      {activeTab === "services" && (
        <ServicesTab services={services} onServicesChange={setServices} />
      )}

      {activeTab === "hours" && (
        <HoursTab clinic={clinic} onClinicChange={setClinic} />
      )}
    </div>
  );
}