import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const filter: Record<string, unknown> = { isActive: true };
    if (category && category !== "All") {
      filter.category = category;
    }

    const services = await Service.find(filter)
      .sort({ category: 1, price: 1 })
      .lean();

    return NextResponse.json({
      services,
      total: services.length,
    });
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json(
      { error: "Failed to load dental treatments" },
      { status: 500 }
    );
  }
}