import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthCookieOptions,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import type { UserRole, UserStatus } from "@/lib/constants";
import { dbErrorResponse, serializeProfile } from "@/lib/helpers";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(String(password), user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (user.status === "rejected") {
      return NextResponse.json(
        {
          error:
            "Your account verification was declined. Contact director@ssbesitm.org for assistance.",
        },
        { status: 403 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
      status: user.status as UserStatus,
    });

    const res = NextResponse.json({
      user: {
        _id: user.id,
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        avatar: user.avatar,
        program: user.program,
        batch: user.batch,
        profileCompleted: user.profileCompleted,
        profile: user.profile ? serializeProfile(user.profile) : null,
      },
    });

    res.cookies.set({
      ...getAuthCookieOptions(),
      value: token,
    });

    return res;
  } catch (err) {
    return dbErrorResponse(err, "Unable to sign in right now.");
  }
}
