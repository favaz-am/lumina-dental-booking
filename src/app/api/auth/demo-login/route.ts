import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AdminUser } from "@/models/AdminUser";
import {
  ADMIN_COOKIE_NAME,
  DEMO_ADMIN_EMAIL,
  getAdminCookieOptions,
  signAdminToken,
} from "@/lib/auth";

export async function POST() {
  try {
    await connectDB();

    const demoAdmin = await AdminUser.findOne({
      email: DEMO_ADMIN_EMAIL,
    }).lean();

    if (!demoAdmin) {
      return NextResponse.json(
        {
          error:
            "Demo admin account not found. Please run `npm run seed` first.",
        },
        { status: 404 }
      );
    }

    const sessionPayload = {
      userId: String(demoAdmin._id),
      email: demoAdmin.email,
      name: demoAdmin.name,
      role: demoAdmin.role,
    };

    const token = await signAdminToken(sessionPayload);

    const response = NextResponse.json({
      message: "Signed in as Demo Admin",
      admin: sessionPayload,
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
    return response;
  } catch (error) {
    console.error("POST /api/auth/demo-login error:", error);
    return NextResponse.json(
      { error: "Demo login failed" },
      { status: 500 }
    );
  }
}