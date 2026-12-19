import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Service } from "@/models/Service";
import { getAdminSession } from "@/lib/auth";
import { adminServiceSchema, slugify } from "@/lib/admin-validations";
import { formatZodErrors } from "@/lib/validations";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const services = await Service.find()
      .sort({ isActive: -1, category: 1, price: 1 })
      .lean();

    return NextResponse.json({ services });
  } catch (error) {
    console.error("GET /api/admin/services error:", error);
    return NextResponse.json(
      { error: "Failed to load treatments" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminServiceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check the form fields", details: formatZodErrors(parsed.error) },
        { status: 400 }
      );
    }

    const generatedSlug = slugify(parsed.data.slug || parsed.data.name);
    if (!generatedSlug) {
      return NextResponse.json(
        { error: "Could not generate a valid SEO slug from name" },
        { status: 400 }
      );
    }

    await connectDB();

    const duplicate = await Service.exists({ slug: generatedSlug });
    if (duplicate) {
      return NextResponse.json(
        { error: `A treatment with slug "${generatedSlug}" already exists.` },
        { status: 409 }
      );
    }

    const service = await Service.create({
      ...parsed.data,
      slug: generatedSlug,
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/services error:", error);
    return NextResponse.json(
      { error: "Failed to create treatment" },
      { status: 500 }
    );
  }
}