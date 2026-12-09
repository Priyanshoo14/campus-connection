import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthCookieOptions,
  hashPassword,
  signSessionToken,
} from "@/lib/auth";
import { ACADEMIC_PROGRAMS, type UserRole, type UserStatus } from "@/lib/constants";
import { dbErrorResponse } from "@/lib/helpers";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, role, program, batch } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const allowedSignupRoles = ["student", "alumni", "faculty"] as const;
    const selectedRole = allowedSignupRoles.includes(role) ? role : "student";

    if (program && !ACADEMIC_PROGRAMS.includes(program)) {
      return NextResponse.json(
        { error: "Please select a valid SSBES ITM academic program." },
        { status: 400 }
      );
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const status = selectedRole === "alumni" ? "pending" : "approved";

    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash,
        role: selectedRole,
        status,
        program: program ? String(program) : "",
        batch: batch ? String(batch).trim() : "",
        profileCompleted: false,
        profile: {
          create: {},
        },
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as UserRole,
      status: user.status as UserStatus,
    });

    const res = NextResponse.json(
      {
        user: {
          _id: user.id,
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          program: user.program,
          batch: user.batch,
          avatar: user.avatar,
          profileCompleted: user.profileCompleted,
        },
      },
      { status: 201 }
    );

    res.cookies.set({
      ...getAuthCookieOptions(),
      value: token,
    });

    return res;
  } catch (err) {
    return dbErrorResponse(err, "Unable to create account right now.");
  }
}
