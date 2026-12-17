import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { getAvailableSlots } from "@/lib/slots";
import { slotsQuerySchema, formatZodErrors } from "@/lib/validations";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = slotsQuerySchema.safeParse({
      date: searchParams.get("date") ?? "",
      serviceId: searchParams.get("serviceId") ?? "",
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid query parameters",
          details: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const service = await Service.findOne({
      _id: parsed.data.serviceId,
      isActive: true,
    })
      .select("name duration price")
      .lean();

    if (!service) {
      return NextResponse.json(
        { error: "Selected treatment was not found or is inactive" },
        { status: 404 }
      );
    }

    const result = await getAvailableSlots(parsed.data.date, service.duration);

    return NextResponse.json({
      ...result,
      service: {
        _id: service._id,
        name: service.name,
        duration: service.duration,
        price: service.price,
      },
    });
  } catch (error) {
    console.error("GET /api/slots error:", error);
    return NextResponse.json(
      { error: "Failed to calculate available slots" },
      { status: 500 }
    );
  }
}