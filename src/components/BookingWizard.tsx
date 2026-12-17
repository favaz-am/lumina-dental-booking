"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  User,
} from "lucide-react";
import type { PublicClinic, PublicService } from "@/lib/public-data";

interface SlotItem {
  startTime: string;
  endTime: string;
  label: string;
  available: boolean;
  reason?: "BOOKED";
}

interface SlotsApiResponse {
  date: string;
  isOpen: boolean;
  closedReason?: string;
  slots: SlotItem[];
  availableCount: number;
  error?: string;
}

interface BookingWizardProps {
  services: PublicService[];
  clinic: PublicClinic;
  initialServiceId?: string;
}

function getLocalDateString(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getQuickDates(count = 7) {
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      value: getLocalDateString(i),
      dayShort: d.toLocaleDateString("en-IN", { weekday: "short" }),
      dayNum: d.getDate(),
      monthShort: d.toLocaleDateString("en-IN", { month: "short" }),
      dayOfWeek: d.getDay(),
    });
  }
  return days;
}

export function BookingWizard({
  services,
  clinic,
  initialServiceId,
}: BookingWizardProps) {
  const router = useRouter();
  const todayStr = useMemo(() => getLocalDateString(0), []);
  const quickDates = useMemo(() => getQuickDates(7), []);

  const defaultServiceId =
    services.find((s) => s._id === initialServiceId)?._id ||
    services[0]?._id ||
    "";

  const [selectedServiceId, setSelectedServiceId] =
    useState<string>(defaultServiceId);
  const [selectedDate, setSelectedDate] = useState<string>(
    getLocalDateString(1)
  );
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  const [slotsData, setSlotsData] = useState<SlotsApiResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [slotFetchError, setSlotFetchError] = useState<string>("");
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Patient form state
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [isNewPatient, setIsNewPatient] = useState(true);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const selectedService = services.find((s) => s._id === selectedServiceId);

  // Fetch live slots whenever treatment or date changes
  useEffect(() => {
    if (!selectedServiceId || !selectedDate) return;

    let cancelled = false;

    async function fetchSlots() {
      setLoadingSlots(true);
      setSlotFetchError("");
      setSelectedSlot("");

      try {
        const res = await fetch(
          `/api/slots?date=${encodeURIComponent(selectedDate)}&serviceId=${encodeURIComponent(selectedServiceId)}`
        );
        const data: SlotsApiResponse = await res.json();

        if (!cancelled) {
          if (!res.ok) {
            setSlotFetchError(data.error || "Failed to load available slots.");
            setSlotsData(null);
          } else {
            setSlotsData(data);
          }
        }
      } catch {
        if (!cancelled) {
          setSlotFetchError("Network error while checking slots. Please retry.");
          setSlotsData(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      }
    }

    fetchSlots();
    return () => {
      cancelled = true;
    };
  }, [selectedServiceId, selectedDate, refreshKey]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setFieldErrors({});

    if (!selectedSlot) {
      setFormError("Please choose an available time slot before confirming.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          date: selectedDate,
          startTime: selectedSlot,
          patientName,
          patientPhone,
          patientEmail,
          isNewPatient,
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.details) {
          setFieldErrors(data.details);
        }
        setFormError(data.error || "Could not complete booking.");

        // If double-booked (409), refresh live slots immediately
        if (res.status === 409) {
          setRefreshKey((k) => k + 1);
        }
        return;
      }

      router.push(`/book/confirmation/${data.booking.bookingId}`);
    } catch {
      setFormError("Something went wrong. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const closedDayNumbers = useMemo(
    () =>
      new Set(
        clinic.weeklySchedule
          .filter((d) => !d.isOpen)
          .map((d) => d.dayOfWeek)
      ),
    [clinic.weeklySchedule]
  );

  const selectedSlotObj = slotsData?.slots.find(
    (s) => s.startTime === selectedSlot
  );

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      {/* Left 2 Columns: 3-Step Booking Form */}
      <div className="space-y-8 lg:col-span-2">
        {/* Step 1: Treatment Selection */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
              1
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Select Dental Treatment
            </h2>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {services.map((service) => {
              const isSelected = service._id === selectedServiceId;
              return (
                <button
                  key={service._id}
                  type="button"
                  onClick={() => setSelectedServiceId(service._id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600"
                      : "border-slate-200 bg-white hover:border-teal-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-teal-700">
                      {service.category}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
                    )}
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {service.name}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {service.duration} min
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      ₹{service.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Date & Live Slot Picker */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
              2
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Choose Date & Available Slot
            </h2>
          </div>

          {/* Quick 7-day selector */}
          <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {quickDates.map((d) => {
              const isSelected = d.value === selectedDate;
              const isClosed = closedDayNumbers.has(d.dayOfWeek);
              return (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setSelectedDate(d.value)}
                  className={`flex flex-col items-center rounded-xl border px-2 py-2.5 text-center transition ${
                    isSelected
                      ? "border-teal-600 bg-teal-600 text-white"
                      : isClosed
                        ? "border-slate-200 bg-slate-50 text-slate-400"
                        : "border-slate-200 bg-white text-slate-700 hover:border-teal-400"
                  }`}
                >
                  <span className="text-[11px] font-medium uppercase">
                    {d.dayShort}
                  </span>
                  <span className="mt-0.5 text-base font-bold">{d.dayNum}</span>
                  <span className="text-[10px] opacity-80">{d.monthShort}</span>
                </button>
              );
            })}
          </div>

          {/* Custom Date Picker for dates further ahead */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <label
              htmlFor="booking-date"
              className="flex items-center gap-2 text-sm font-medium text-slate-700"
            >
              <Calendar className="h-4 w-4 text-teal-600" />
              <span>Or pick another date:</span>
            </label>
            <input
              id="booking-date"
              type="date"
              min={todayStr}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>

          {/* Time Slots Grid */}
          <div className="mt-5">
            {loadingSlots ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-200 py-10 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
                <span>Checking real-time availability...</span>
              </div>
            ) : slotFetchError ? (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{slotFetchError}</span>
              </div>
            ) : slotsData && !slotsData.isOpen ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
                <p className="text-sm font-semibold text-amber-900">
                  Clinic Closed on {selectedDate}
                </p>
                <p className="mt-1 text-xs text-amber-700">
                  {slotsData.closedReason}
                </p>
              </div>
            ) : slotsData && slotsData.slots.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-sm text-slate-600">
                No remaining slots available for this date. Please try the next
                open day.
              </div>
            ) : slotsData ? (
              <>
                <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Showing slots for{" "}
                    <strong className="text-slate-800">
                      {selectedService?.duration} min
                    </strong>{" "}
                    treatment
                  </span>
                  <span className="font-semibold text-teal-700">
                    {slotsData.availableCount} available
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {slotsData.slots.map((slot) => {
                    const isPicked = selectedSlot === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.startTime)}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                          !slot.available
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                            : isPicked
                              ? "border-teal-600 bg-teal-600 text-white shadow-xs"
                              : "border-slate-200 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50/50"
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>
        </section>

        {/* Step 3: Patient Information */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white">
              3
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Patient Details
            </h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="patientName"
                className="block text-sm font-medium text-slate-700"
              >
                Full Name *
              </label>
              <input
                id="patientName"
                type="text"
                required
                placeholder="e.g., Arjun Menon"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
              {fieldErrors.patientName && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.patientName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="patientPhone"
                className="block text-sm font-medium text-slate-700"
              >
                WhatsApp / Phone Number *
              </label>
              <input
                id="patientPhone"
                type="tel"
                required
                placeholder="e.g., 9847012345"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
              {fieldErrors.patientPhone && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.patientPhone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="patientEmail"
                className="block text-sm font-medium text-slate-700"
              >
                Email (Optional)
              </label>
              <input
                id="patientEmail"
                type="email"
                placeholder="arjun@example.com"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
              />
              {fieldErrors.patientEmail && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.patientEmail}
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">
                Patient Type
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsNewPatient(true)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    isNewPatient
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  New Patient
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewPatient(false)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                    !isNewPatient
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  Returning
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-slate-700"
            >
              Symptoms or Notes (Optional)
            </label>
            <textarea
              id="notes"
              rows={3}
              maxLength={300}
              placeholder="e.g., Mild tooth sensitivity on upper left molar..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </section>
      </div>

      {/* Right Column: Sticky Booking Summary */}
      <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:sticky lg:top-24">
        <h3 className="text-base font-bold text-slate-900">
          Booking Summary
        </h3>

        <div className="mt-4 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Treatment</p>
            <p className="font-semibold text-slate-900">
              {selectedService?.name || "—"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-slate-200/80 pt-3">
            <div>
              <p className="text-xs text-slate-500">Date</p>
              <p className="font-semibold text-slate-900">{selectedDate}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Time Slot</p>
              <p className="font-semibold text-teal-700">
                {selectedSlotObj ? selectedSlotObj.label : "Not selected"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/80 pt-3">
            <span className="text-slate-600">
              Duration ({selectedService?.duration || 0} min)
            </span>
            <span className="text-lg font-extrabold text-slate-900">
              ₹{selectedService?.price.toLocaleString("en-IN") || 0}
            </span>
          </div>
        </div>

        {formError && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || !selectedSlot}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Confirming Slot...</span>
            </>
          ) : (
            <>
              <User className="h-4 w-4" />
              <span>Confirm Appointment</span>
            </>
          )}
        </button>

        <p className="mt-3 text-center text-xs text-slate-500">
          Pay at the clinic. Free rescheduling via WhatsApp.
        </p>
      </aside>
    </form>
  );
}