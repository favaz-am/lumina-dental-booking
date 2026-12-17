import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { BusinessHours } from "@/models/BusinessHours";
import { buildWhatsAppBookingUrl } from "@/lib/booking-utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await params;
    const normalizedId = bookingId.trim().toUpperCase();

    if (!/^LUM-\d{5,6}$/.test(normalizedId)) {
      return NextResponse.json(
        { error: "Invalid Booking ID format" },
        { status: 400 }
      );
    }

    await connectDB();

    const booking = await Booking.findOne({ bookingId: normalizedId })
      .select(
        "bookingId serviceSnapshot patientName patientPhone isNewPatient date startTime endTime status notes createdAt"
      )
      .lean();

    if (!booking) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    const clinic = await BusinessHours.findOne()
      .select("clinicName whatsappNumber address city phone")
      .lean();

    const whatsappUrl = buildWhatsAppBookingUrl({
      whatsappNumber: clinic?.whatsappNumber || "919876543210",
      clinicName: clinic?.clinicName || "Lumina Dental Care",
      bookingId: booking.bookingId,
      serviceName: booking.serviceSnapshot.name,
      date: booking.date,
      startTime: booking.startTime,
      patientName: booking.patientName,
      price: booking.serviceSnapshot.price,
    });

    return NextResponse.json({
      booking,
      clinic: clinic
        ? {
            clinicName: clinic.clinicName,
            address: clinic.address,
            city: clinic.city,
            phone: clinic.phone,
          }
        : null,
      whatsappUrl,
    });
  } catch (error) {
    console.error("GET /api/bookings/[bookingId] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch appointment details" },
      { status: 500 }
    );
  }
}