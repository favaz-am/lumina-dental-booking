import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { AdminUser } from "@/models/AdminUser";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieOptions,
  signAdminToken,
} from "@/lib/auth";
import { formatZodErrors } from "@/lib/validations";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please enter a valid email and password",
          details: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const admin = await AdminUser.findOne({ email: parsed.data.email }).lean();
    if (!admin) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(
      parsed.data.password,
      admin.passwordHash
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const sessionPayload = {
      userId: String(admin._id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };

    const token = await signAdminToken(sessionPayload);

    const response = NextResponse.json({
      message: "Signed in successfully",
      admin: sessionPayload,
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
    return response;
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json(
      { error: "Failed to sign in" },
      { status: 500 }
    );
  }
}