import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, isNonEmptyId } from "@/lib/helpers";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!isNonEmptyId(id)) {
      return NextResponse.json({ error: "Invalid request ID" }, { status: 400 });
    }

    const { status, meetingLink, scheduledAt, mentorNotes } = await req.json();
    if (!["accepted", "declined", "completed"].includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }

    const requestDoc = await prisma.mentorshipRequest.findUnique({
      where: { id },
    });
    if (!requestDoc) {
      return NextResponse.json(
        { error: "Mentorship request not found." },
        { status: 404 }
      );
    }

    if (
      requestDoc.mentorId !== session.userId &&
      session.role !== "admin"
    ) {
      return NextResponse.json(
        { error: "Only the assigned mentor can update this request." },
        { status: 403 }
      );
    }

    const updated = await prisma.mentorshipRequest.update({
      where: { id: requestDoc.id },
      data: {
        status,
        ...(typeof meetingLink === "string"
          ? { meetingLink: meetingLink.trim() }
          : {}),
        ...(typeof scheduledAt === "string"
          ? { scheduledAt: scheduledAt.trim() }
          : {}),
        ...(typeof mentorNotes === "string"
          ? { mentorNotes: mentorNotes.trim() }
          : {}),
      },
    });

    await prisma.notification.create({
      data: {
        userId: requestDoc.menteeId,
        actorId: session.userId,
        type: "mentorship_update",
        title: `Mentorship request ${status}`,
        message: `${session.name} ${status} your mentorship request for "${requestDoc.topic}".`,
        link: "/mentorship",
      },
    });

    return NextResponse.json({ request: { ...updated, _id: updated.id } });
  } catch (err) {
    return dbErrorResponse(err, "Failed to update mentorship request.");
  }
}
