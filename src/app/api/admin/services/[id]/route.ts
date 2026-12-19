import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { getAdminSession } from "@/lib/auth";
import { adminServiceSchema, slugify } from "@/lib/admin-validations";
import { formatZodErrors } from "@/lib/validations";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid treatment ID" }, { status: 400 });
  }

  try {
    const body = await request.json();

    await connectDB();

    // Quick toggle support when only isActive is sent
    if (
      typeof body === "object" &&
      body !== null &&
      Object.keys(body).length === 1 &&
      typeof body.isActive === "boolean"
    ) {
      const toggled = await Service.findByIdAndUpdate(
        id,
        { $set: { isActive: body.isActive } },
        { returnDocument: "after" }
      ).lean();

      if (!toggled) {
        return NextResponse.json({ error: "Treatment not found" }, { status: 404 });
      }
      return NextResponse.json({ service: toggled });
    }

    const parsed = adminServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the form fields", details: formatZodErrors(parsed.error) },
        { status: 400 }
      );
    }

    const normalizedSlug = slugify(parsed.data.slug || parsed.data.name);
    if (!normalizedSlug) {
      return NextResponse.json({ error: "Invalid SEO slug" }, { status: 400 });
    }

    const duplicate = await Service.exists({
      slug: normalizedSlug,
      _id: { $ne: id },
    });
    if (duplicate) {
      return NextResponse.json(
        { error: `Another treatment already uses slug "${normalizedSlug}".` },
        { status: 409 }
      );
    }

    const updated = await Service.findByIdAndUpdate(
      id,
      { $set: { ...parsed.data, slug: normalizedSlug } },
      { returnDocument: "after", runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Treatment not found" }, { status: 404 });
    }

    return NextResponse.json({ service: updated });
  } catch (error) {
    console.error("PATCH /api/admin/services/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update treatment" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid treatment ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Service.findByIdAndDelete(id).lean();

    if (!deleted) {
      return NextResponse.json({ error: "Treatment not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Treatment deleted" });
  } catch (error) {
    console.error("DELETE /api/admin/services/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete treatment" },
      { status: 500 }
    );
  }
}