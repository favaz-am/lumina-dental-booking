import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { Booking } from "@/models/Booking";
import { BusinessHours } from "@/models/BusinessHours";
import { AdminUser } from "@/models/AdminUser";

export async function GET() {
  try {
    await connectDB();

    const [services, bookings, businessConfigs, admins] = await Promise.all([
      Service.countDocuments(),
      Booking.countDocuments(),
      BusinessHours.countDocuments(),
      AdminUser.countDocuments(),
    ]);

    return NextResponse.json({
      status: "ok",
      clinic: "Lumina Dental Care",
      database: "connected",
      counts: { services, bookings, businessConfigs, admins },
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }
}