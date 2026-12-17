import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { BusinessHours } from "@/models/BusinessHours";

export async function GET() {
  try {
    await connectDB();

    const clinic = await BusinessHours.findOne()
      .select(
        "clinicName tagline address city phone whatsappNumber slotInterval weeklySchedule blockedDates"
      )
      .lean();

    if (!clinic) {
      return NextResponse.json(
        { error: "Clinic profile not configured yet" },
        { status: 404 }
      );
    }

    return NextResponse.json({ clinic });
  } catch (error) {
    console.error("GET /api/clinic error:", error);
    return NextResponse.json(
      { error: "Failed to load clinic information" },
      { status: 500 }
    );
  }
}