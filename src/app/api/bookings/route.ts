import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { Booking } from "@/models/Booking";
import { BusinessHours } from "@/models/BusinessHours";
import { isSlotAvailable } from "@/lib/slots";
import { createBookingSchema, formatZodErrors } from "@/lib/validations";
import {
  generateUniqueBookingId,
  buildWhatsAppBookingUrl,
} from "@/lib/booking-utils";

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 }
      );
    }

    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please fix the highlighted fields",
          details: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await connectDB();

    // 1. Verify treatment exists and is active
    const service = await Service.findOne({
      _id: data.serviceId,
      isActive: true,
    }).lean();

    if (!service) {
      return NextResponse.json(
        { error: "Selected treatment is no longer available" },
        { status: 404 }
      );
    }

    // 2. Real-time double-booking guard
    const slotCheck = await isSlotAvailable(
      data.date,
      data.startTime,
      service.duration
    );

    if (!slotCheck.valid || !slotCheck.endTime) {
      return NextResponse.json(
        { error: slotCheck.error || "Selected time slot is unavailable" },
        { status: 409 }
      );
    }

    // 3. Create appointment record
    const bookingId = await generateUniqueBookingId();

    const booking = await Booking.create({
      bookingId,
      serviceId: service._id,
      serviceSnapshot: {
        name: service.name,
        slug: service.slug,
        duration: service.duration,
        price: service.price,
      },
      patientName: data.patientName,
      patientPhone: data.patientPhone,
      patientEmail: data.patientEmail || undefined,
      isNewPatient: data.isNewPatient,
      date: data.date,
      startTime: data.startTime,
      endTime: slotCheck.endTime,
      status: "PENDING",
      notes: data.notes || undefined,
    });

    // 4. Build pre-filled WhatsApp confirmation link
    const clinic = await BusinessHours.findOne()
      .select("clinicName whatsappNumber address city phone")
      .lean();

    const whatsappUrl = buildWhatsAppBookingUrl({
      whatsappNumber: clinic?.whatsappNumber || "919876543210",
      clinicName: clinic?.clinicName || "Lumina Dental Care",
      bookingId: booking.bookingId,
      serviceName: service.name,
      date: booking.date,
      startTime: booking.startTime,
      patientName: booking.patientName,
      price: service.price,
    });

    return NextResponse.json(
      {
        message: "Appointment booked successfully",
        booking: {
          bookingId: booking.bookingId,
          serviceSnapshot: booking.serviceSnapshot,
          patientName: booking.patientName,
          patientPhone: booking.patientPhone,
          isNewPatient: booking.isNewPatient,
          date: booking.date,
          startTime: booking.startTime,
          endTime: booking.endTime,
          status: booking.status,
          notes: booking.notes,
        },
        clinic: clinic
          ? {
              clinicName: clinic.clinicName,
              address: clinic.address,
              city: clinic.city,
              phone: clinic.phone,
            }
          : null,
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Failed to create appointment" },
      { status: 500 }
    );
  }
}