import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, isNonEmptyId, serializeUser } from "@/lib/helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    if (!isNonEmptyId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    const { status, role } = await req.json();
    const data: {
      status?: "pending" | "approved" | "rejected";
      role?: "student" | "alumni" | "faculty" | "admin";
    } = {};

    if (status && ["pending", "approved", "rejected"].includes(status)) {
      data.status = status;
    }
    if (role && ["student", "alumni", "faculty", "admin"].includes(role)) {
      data.role = role;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No valid fields to update." },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatar: true,
        program: true,
        batch: true,
      },
    });

    if (status === "approved" || status === "rejected") {
      await prisma.notification.create({
        data: {
          userId: user.id,
          actorId: session.userId,
          type: "verification_update",
          title:
            status === "approved"
              ? "Account Verified!"
              : "Verification Update",
          message:
            status === "approved"
              ? "Your SSBES ITM alumni account has been verified and is now live in the directory."
              : "Your account verification status was updated. Contact director@ssbesitm.org for details.",
          link: "/dashboard",
        },
      });
    }

    return NextResponse.json({ user: serializeUser(user) });
  } catch (err) {
    return dbErrorResponse(err, "Failed to update user.");
  }
}
