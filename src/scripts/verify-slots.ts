import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { BusinessHours } from "@/models/BusinessHours";
import { getAvailableSlots, isSlotAvailable } from "@/lib/slots";

async function verify() {
  try {
    await connectDB();

    const sampleBooking = await Booking.findOne({ bookingId: "LUM-10001" }).lean();
    const config = await BusinessHours.findOne().lean();

    if (!sampleBooking || !config) {
      console.log("Run `npm run seed` first!");
      return;
    }

    const testDate = sampleBooking.date;
    console.log(`\n--- Test 1: 60-min Root Canal on ${testDate} ---`);
    console.log("(Existing CONFIRMED booking: 10:00-10:45 | CANCELLED booking: 11:30-12:00)");

    const result60 = await getAvailableSlots(testDate, 60);
    console.log(`Clinic Open: ${result60.isOpen} | Total Slots: ${result60.slots.length} | Available: ${result60.availableCount}`);

    const bookedSlots = result60.slots.filter((s) => !s.available).map((s) => s.startTime);
    console.log("Blocked start times for 60-min service:", bookedSlots);
    // Expected: ["09:30", "10:00", "10:30"] because all three overlap 10:00-10:45!
    // And 11:30 should still be AVAILABLE because LUM-10002 is CANCELLED!

    const checkCancelledSlot = await isSlotAvailable(testDate, "11:30", 60);
    console.log("Is 11:30 (cancelled booking) available?", checkCancelledSlot);

    const checkConflictSlot = await isSlotAvailable(testDate, "09:30", 60);
    console.log("Is 09:30 (overlaps 10:00 booking) available?", checkConflictSlot);

    // Test 2: Blocked Holiday Date
    const blockedDate = config.blockedDates[0]?.date;
    if (blockedDate) {
      console.log(`\n--- Test 2: Blocked Date (${blockedDate}) ---`);
      const blockedResult = await getAvailableSlots(blockedDate, 30);
      console.log(`Clinic Open: ${blockedResult.isOpen} | Reason: ${blockedResult.closedReason}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

verify();