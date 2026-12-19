"use client";

import { useState } from "react";
import { CalendarOff, Loader2, Plus, Save, Trash2 } from "lucide-react";
import type { AdminClinicHours } from "./types";

interface HoursTabProps {
  clinic: AdminClinicHours;
  onClinicChange: (next: AdminClinicHours) => void;
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function HoursTab({ clinic, onClinicChange }: HoursTabProps) {
  const [draft, setDraft] = useState<AdminClinicHours>(clinic);
  const [newHolidayDate, setNewHolidayDate] = useState("");
  const [newHolidayReason, setNewHolidayReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function updateDay(
    dayOfWeek: number,
    patch: Partial<AdminClinicHours["weeklySchedule"][number]>
  ) {
    setDraft((prev) => ({
      ...prev,
      weeklySchedule: prev.weeklySchedule.map((day) =>
        day.dayOfWeek === dayOfWeek ? { ...day, ...patch } : day
      ),
    }));
  }

  function addBlockedDate() {
    if (!newHolidayDate) return;
    if (draft.blockedDates.some((b) => b.date === newHolidayDate)) {
      setFeedback({ type: "err", text: `${newHolidayDate} is already blocked.` });
      return;
    }

    const updatedBlocked = [
      ...draft.blockedDates,
      {
        date: newHolidayDate,
        reason: newHolidayReason.trim() || "Clinic Holiday",
      },
    ].sort((a, b) => a.date.localeCompare(b.date));

    setDraft((prev) => ({ ...prev, blockedDates: updatedBlocked }));
    setNewHolidayDate("");
    setNewHolidayReason("");
    setFeedback(null);
  }

  function removeBlockedDate(dateToRemove: string) {
    setDraft((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((b) => b.date !== dateToRemove),
    }));
  }

  async function handleSaveAll(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/admin/hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Failed to save settings." });
        return;
      }

      const saved: AdminClinicHours = {
        clinicName: data.clinic.clinicName,
        tagline: data.clinic.tagline || "",
        address: data.clinic.address || "",
        city: data.clinic.city || "",
        phone: data.clinic.phone || "",
        whatsappNumber: data.clinic.whatsappNumber,
        slotInterval: data.clinic.slotInterval,
        weeklySchedule: data.clinic.weeklySchedule.map(
          (d: AdminClinicHours["weeklySchedule"][number]) => ({
            dayOfWeek: d.dayOfWeek,
            isOpen: d.isOpen,
            openTime: d.openTime,
            closeTime: d.closeTime,
            breakStart: d.breakStart || "",
            breakEnd: d.breakEnd || "",
          })
        ),
        blockedDates: data.clinic.blockedDates.map(
          (b: AdminClinicHours["blockedDates"][number]) => ({
            date: b.date,
            reason: b.reason || "Clinic Holiday",
          })
        ),
      };

      setDraft(saved);
      onClinicChange(saved);
      setFeedback({
        type: "ok",
        text: "Clinic hours & blocked dates saved. Live slot availability updated immediately.",
      });
    } catch {
      setFeedback({ type: "err", text: "Network error while saving clinic hours." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSaveAll} className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold ${
            feedback.type === "ok"
              ? "border border-teal-200 bg-teal-50 text-teal-800"
              : "border border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Clinic Contact & Slot Interval */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">
          Clinic Profile & WhatsApp Settings
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Clinic Name
            </label>
            <input
              type="text"
              required
              value={draft.clinicName}
              onChange={(e) => setDraft({ ...draft, clinicName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              required
              placeholder="919876543210"
              value={draft.whatsappNumber}
              onChange={(e) =>
                setDraft({ ...draft, whatsappNumber: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Slot Interval (minutes)
            </label>
            <select
              value={draft.slotInterval}
              onChange={(e) =>
                setDraft({ ...draft, slotInterval: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            >
              <option value={15}>Every 15 minutes</option>
              <option value={30}>Every 30 minutes</option>
              <option value={45}>Every 45 minutes</option>
              <option value={60}>Every 60 minutes</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Display Phone
            </label>
            <input
              type="text"
              required
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700">
              Clinic Address
            </label>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Weekly Schedule */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">
          Weekly Operating Hours & Lunch Break
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Changes here directly control which time slots patients can book online.
        </p>

        <div className="mt-4 divide-y divide-slate-100">
          {draft.weeklySchedule.map((day) => (
            <div
              key={day.dayOfWeek}
              className="grid items-center gap-3 py-3 sm:grid-cols-12"
            >
              <div className="flex items-center gap-3 sm:col-span-3">
                <input
                  type="checkbox"
                  checked={day.isOpen}
                  onChange={(e) =>
                    updateDay(day.dayOfWeek, { isOpen: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-teal-600"
                />
                <span
                  className={`text-sm font-semibold ${
                    day.isOpen ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {DAY_NAMES[day.dayOfWeek]}
                </span>
              </div>

              {day.isOpen ? (
                <>
                  <div className="flex items-center gap-2 sm:col-span-4">
                    <input
                      type="time"
                      value={day.openTime}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { openTime: e.target.value })
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <span className="text-xs text-slate-400">to</span>
                    <input
                      type="time"
                      value={day.closeTime}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { closeTime: e.target.value })
                      }
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div className="flex items-center gap-2 sm:col-span-5">
                    <span className="text-[11px] font-medium text-slate-500">
                      Break:
                    </span>
                    <input
                      type="time"
                      value={day.breakStart}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { breakStart: e.target.value })
                      }
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                    />
                    <span className="text-xs text-slate-400">–</span>
                    <input
                      type="time"
                      value={day.breakEnd}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { breakEnd: e.target.value })
                      }
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-700"
                    />
                  </div>
                </>
              ) : (
                <div className="sm:col-span-9">
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600">
                    Closed All Day
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Blocked Dates / Holidays */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <CalendarOff className="h-4 w-4 text-teal-600" />
          <h2 className="text-base font-bold text-slate-900">
            Blocked Dates & Holidays
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Add clinic holidays or maintenance days, then click Save Settings below.
        </p>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Date
            </label>
            <input
              type="date"
              value={newHolidayDate}
              onChange={(e) => setNewHolidayDate(e.target.value)}
              className="mt-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="min-w-56 flex-1">
            <label className="block text-xs font-semibold text-slate-700">
              Reason (shown to patients)
            </label>
            <input
              type="text"
              placeholder="e.g., Public Holiday / Doctor Leave"
              value={newHolidayReason}
              onChange={(e) => setNewHolidayReason(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <button
            type="button"
            onClick={addBlockedDate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-600 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-100"
          >
            <Plus className="h-4 w-4" />
            <span>Block Date</span>
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {draft.blockedDates.length === 0 ? (
            <p className="text-xs text-slate-400">No blocked dates scheduled.</p>
          ) : (
            draft.blockedDates.map((item) => (
              <div
                key={item.date}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-bold text-slate-900">{item.date}</span>
                  <span className="ml-3 text-xs text-slate-600">
                    {item.reason}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeBlockedDate(item.date)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Sticky Save Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving Clinic Settings...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>Save All Clinic Hours & Blocked Dates</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}