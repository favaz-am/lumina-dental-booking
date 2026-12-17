import { connectDB } from "@/lib/db";
import { BusinessHours } from "@/models/BusinessHours";
import { Booking } from "@/models/Booking";

const CLINIC_TIMEZONE = "Asia/Kolkata";
const SAME_DAY_LEAD_MINUTES = 30; // Prevent booking a slot starting in < 30 mins

export interface TimeSlot {
  startTime: string; // "09:00"
  endTime: string; // "09:45"
  label: string; // "9:00 AM"
  available: boolean;
  reason?: "BOOKED";
}

export interface SlotsResult {
  date: string;
  isOpen: boolean;
  closedReason?: string;
  serviceDuration: number;
  slots: TimeSlot[];
  availableCount: number;
}

/** Convert "HH:mm" (24h) -> minutes from midnight */
export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** Convert minutes from midnight -> "HH:mm" (24h) */
export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Convert "HH:mm" -> "9:30 AM" for display */
export function formatTo12Hour(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

/** Timezone-safe day-of-week (0 = Sun ... 6 = Sat) from "YYYY-MM-DD" */
export function getDayOfWeek(dateStr: string): number {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** Current date ("YYYY-MM-DD") and current minutes in clinic timezone (IST) */
export function getClinicNow(): { todayStr: string; currentMinutes: number } {
  const now = new Date();

  const todayStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: CLINIC_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const hour = Number(timeParts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(timeParts.find((p) => p.type === "minute")?.value ?? 0);

  return { todayStr, currentMinutes: hour * 60 + minute };
}

/** True if [startA, endA) overlaps [startB, endB) */
export function hasOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return startA < endB && endA > startB;
}

/** Generate all slots and availability status for a given date + treatment duration */
export async function getAvailableSlots(
  date: string,
  serviceDuration: number
): Promise<SlotsResult> {
  await connectDB();

  const { todayStr, currentMinutes } = getClinicNow();

  // 1. Reject past dates
  if (date < todayStr) {
    return {
      date,
      isOpen: false,
      closedReason: "Cannot book appointments in the past.",
      serviceDuration,
      slots: [],
      availableCount: 0,
    };
  }

  // 2. Load clinic hours config
  const config = await BusinessHours.findOne().lean();
  if (!config) {
    return {
      date,
      isOpen: false,
      closedReason: "Clinic hours are not configured yet.",
      serviceDuration,
      slots: [],
      availableCount: 0,
    };
  }

  // 3. Check if date is blocked (holiday / maintenance)
  const blocked = config.blockedDates.find((b) => b.date === date);
  if (blocked) {
    return {
      date,
      isOpen: false,
      closedReason: blocked.reason || "Clinic is closed on this date.",
      serviceDuration,
      slots: [],
      availableCount: 0,
    };
  }

  // 4. Check weekly schedule for that day of week
  const dayOfWeek = getDayOfWeek(date);
  const daySchedule = config.weeklySchedule.find((d) => d.dayOfWeek === dayOfWeek);

  if (!daySchedule || !daySchedule.isOpen) {
    return {
      date,
      isOpen: false,
      closedReason: "Clinic is closed on this day.",
      serviceDuration,
      slots: [],
      availableCount: 0,
    };
  }

  // 5. Fetch active bookings for this date (ignore CANCELLED bookings)
  const existingBookings = await Booking.find({
    date,
    status: { $in: ["PENDING", "CONFIRMED", "COMPLETED"] },
  })
    .select("startTime endTime")
    .lean();

  const busyRanges = existingBookings.map((b) => ({
    start: timeToMinutes(b.startTime),
    end: timeToMinutes(b.endTime),
  }));

  // 6. Generate candidate slots
  const openMin = timeToMinutes(daySchedule.openTime);
  const closeMin = timeToMinutes(daySchedule.closeTime);
  const interval = config.slotInterval || 30;

  const hasBreak = Boolean(daySchedule.breakStart && daySchedule.breakEnd);
  const breakStartMin = hasBreak ? timeToMinutes(daySchedule.breakStart!) : -1;
  const breakEndMin = hasBreak ? timeToMinutes(daySchedule.breakEnd!) : -1;

  const isToday = date === todayStr;
  const minAllowedStart = currentMinutes + SAME_DAY_LEAD_MINUTES;

  const slots: TimeSlot[] = [];

  for (
    let slotStart = openMin;
    slotStart + serviceDuration <= closeMin;
    slotStart += interval
  ) {
    const slotEnd = slotStart + serviceDuration;

    // Skip slots overlapping clinic lunch break
    if (hasBreak && hasOverlap(slotStart, slotEnd, breakStartMin, breakEndMin)) {
      continue;
    }

    // Skip slots that have already passed today
    if (isToday && slotStart < minAllowedStart) {
      continue;
    }

    // Check against existing bookings
    const isBooked = busyRanges.some((busy) =>
      hasOverlap(slotStart, slotEnd, busy.start, busy.end)
    );

    const startTime = minutesToTime(slotStart);
    const endTime = minutesToTime(slotEnd);

    slots.push({
      startTime,
      endTime,
      label: formatTo12Hour(startTime),
      available: !isBooked,
      ...(isBooked ? { reason: "BOOKED" } : {}),
    });
  }

  const availableCount = slots.filter((s) => s.available).length;

  return {
    date,
    isOpen: true,
    serviceDuration,
    slots,
    availableCount,
  };
}

/** Verify a single requested slot right before creating a booking */
export async function isSlotAvailable(
  date: string,
  startTime: string,
  serviceDuration: number
): Promise<{ valid: boolean; endTime?: string; error?: string }> {
  const result = await getAvailableSlots(date, serviceDuration);

  if (!result.isOpen) {
    return { valid: false, error: result.closedReason || "Clinic is closed on this date." };
  }

  const matchedSlot = result.slots.find((s) => s.startTime === startTime);

  if (!matchedSlot) {
    return { valid: false, error: "Selected time slot is invalid or outside clinic hours." };
  }

  if (!matchedSlot.available) {
    return {
      valid: false,
      error: "This time slot was just booked. Please pick another slot.",
    };
  }

  return { valid: true, endTime: matchedSlot.endTime };
}