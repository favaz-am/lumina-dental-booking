import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { BusinessHours } from "@/models/BusinessHours";
import { getAdminSession } from "@/lib/auth";
import { adminHoursSchema } from "@/lib/admin-validations";
import { formatZodErrors } from "@/lib/validations";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const clinic = await BusinessHours.findOne().lean();
    if (!clinic) {
      return NextResponse.json({ error: "Clinic settings not found" }, { status: 404 });
    }

    return NextResponse.json({ clinic });
  } catch (error) {
    console.error("GET /api/admin/hours error:", error);
    return NextResponse.json(
      { error: "Failed to load clinic hours" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminHoursSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check clinic hours fields", details: formatZodErrors(parsed.error) },
        { status: 400 }
      );
    }

    // Validate openTime < closeTime on open days
    for (const day of parsed.data.weeklySchedule) {
      if (day.isOpen && day.openTime >= day.closeTime) {
        return NextResponse.json(
          { error: "Closing time must be later than opening time on open days." },
          { status: 400 }
        );
      }
      if (day.breakStart && day.breakEnd && day.breakStart >= day.breakEnd) {
        return NextResponse.json(
          { error: "Break end time must be later than break start time." },
          { status: 400 }
        );
      }
    }

    // Deduplicate & sort blocked dates chronologically
    const uniqueBlockedMap = new Map<string, { date: string; reason: string }>();
    for (const item of parsed.data.blockedDates) {
      uniqueBlockedMap.set(item.date, {
        date: item.date,
        reason: item.reason || "Clinic Holiday",
      });
    }
    const sortedBlockedDates = Array.from(uniqueBlockedMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    const sortedSchedule = [...parsed.data.weeklySchedule].sort(
      (a, b) => a.dayOfWeek - b.dayOfWeek
    );

    await connectDB();

    const cleanWhatsapp = parsed.data.whatsappNumber.replace(/\D/g, "");

    const existing = await BusinessHours.findOne();
    const updated = existing
      ? await BusinessHours.findByIdAndUpdate(
          existing._id,
          {
            $set: {
              ...parsed.data,
              whatsappNumber: cleanWhatsapp,
              weeklySchedule: sortedSchedule,
              blockedDates: sortedBlockedDates,
            },
          },
          { returnDocument: "after", runValidators: true }
        ).lean()
      : (
          await BusinessHours.create({
            ...parsed.data,
            whatsappNumber: cleanWhatsapp,
            weeklySchedule: sortedSchedule,
            blockedDates: sortedBlockedDates,
          })
        ).toObject();

    return NextResponse.json({ clinic: updated });
  } catch (error) {
    console.error("PUT /api/admin/hours error:", error);
    return NextResponse.json(
      { error: "Failed to save clinic hours" },
      { status: 500 }
    );
  }
}