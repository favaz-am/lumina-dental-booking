"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { AdminBooking, BookingStatus } from "./types";

interface BookingsTabProps {
  bookings: AdminBooking[];
  clinicName: string;
  onBookingsChange: (next: AdminBooking[]) => void;
}

const STATUS_TABS: { label: string; value: "ALL" | BookingStatus }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const STATUS_STYLES: Record<BookingStatus, string> = {
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-teal-50 text-teal-800 border-teal-200",
  COMPLETED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  CANCELLED: "bg-rose-50 text-rose-700 border-rose-200",
};

function formatTime12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(m).padStart(2, "0")} ${period}`;
}

function buildPatientWhatsAppLink(booking: AdminBooking, clinicName: string) {
  let digits = booking.patientPhone.replace(/\D/g, "");
  if (digits.length === 10) {
    digits = `91${digits}`;
  }
  const msg = `Hi ${booking.patientName}, this is ${clinicName}. Your appointment (${booking.bookingId}) for ${booking.serviceSnapshot.name} on ${booking.date} at ${formatTime12h(booking.startTime)} is currently ${booking.status}. Please reply if you need any help!`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

export function BookingsTab({
  bookings,
  clinicName,
  onBookingsChange,
}: BookingsTabProps) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | BookingStatus>("ALL");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (dateFilter && b.date !== dateFilter) return false;
      if (q) {
        const match =
          b.bookingId.toLowerCase().includes(q) ||
          b.patientName.toLowerCase().includes(q) ||
          b.patientPhone.toLowerCase().includes(q) ||
          b.serviceSnapshot.name.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, dateFilter, search]);

  async function handleStatusChange(bookingId: string, nextStatus: BookingStatus) {
    setBusyId(bookingId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Failed to update status." });
        return;
      }
      onBookingsChange(
        bookings.map((b) => (b._id === bookingId ? { ...b, status: nextStatus } : b))
      );
      setFeedback({ type: "ok", text: `Updated ${data.booking.bookingId} to ${nextStatus}.` });
    } catch {
      setFeedback({ type: "err", text: "Network error while updating status." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(booking: AdminBooking) {
    if (!confirm(`Delete appointment ${booking.bookingId} for ${booking.patientName}?`)) {
      return;
    }
    setBusyId(booking._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/bookings/${booking._id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setFeedback({ type: "err", text: data.error || "Failed to delete appointment." });
        return;
      }
      onBookingsChange(bookings.filter((b) => b._id !== booking._id));
      setFeedback({ type: "ok", text: `Deleted ${booking.bookingId}.` });
    } catch {
      setFeedback({ type: "err", text: "Network error while deleting appointment." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Pills */}
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
              const count =
                tab.value === "ALL"
                  ? bookings.length
                  : bookings.filter((b) => b.status === tab.value).length;
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-teal-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-white text-slate-700"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Date Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search ID, patient, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-56 rounded-xl border border-slate-300 py-1.5 pr-3 pl-9 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="relative flex items-center gap-1">
              <Calendar className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border border-slate-300 py-1.5 pr-2 pl-8 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
              />
              {dateFilter && (
                <button
                  type="button"
                  onClick={() => setDateFilter("")}
                  title="Clear date filter"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-3 rounded-xl px-3 py-2 text-xs font-medium ${
              feedback.type === "ok"
                ? "bg-teal-50 text-teal-800"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {filteredBookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No appointments match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Booking & Schedule</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Treatment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((booking) => {
                  const isBusy = busyId === booking._id;
                  return (
                    <tr key={booking._id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono text-xs font-bold text-teal-700">
                          {booking.bookingId}
                        </p>
                        <p className="mt-0.5 font-semibold text-slate-900">
                          {booking.date}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatTime12h(booking.startTime)} –{" "}
                          {formatTime12h(booking.endTime)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-slate-900">
                            {booking.patientName}
                          </p>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {booking.isNewPatient ? "New" : "Returning"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {booking.patientPhone}
                        </p>
                        {booking.notes && (
                          <p className="mt-1 max-w-xs truncate text-xs text-slate-500 italic">
                            &ldquo;{booking.notes}&rdquo;
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-slate-900">
                          {booking.serviceSnapshot.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {booking.serviceSnapshot.duration} min • ₹
                          {booking.serviceSnapshot.price.toLocaleString("en-IN")}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center gap-2">
                          <select
                            value={booking.status}
                            disabled={isBusy}
                            onChange={(e) =>
                              handleStatusChange(
                                booking._id,
                                e.target.value as BookingStatus
                              )
                            }
                            className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold focus:outline-none ${
                              STATUS_STYLES[booking.status]
                            }`}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                          {isBusy && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" />
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={buildPatientWhatsAppLink(booking, clinicName)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Message patient on WhatsApp"
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(booking)}
                            title="Delete booking"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}