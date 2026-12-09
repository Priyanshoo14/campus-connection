import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, isNonEmptyId } from "@/lib/helpers";

export async function POST(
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
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const existing = await prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: { eventId: event.id, userId: session.userId },
      },
    });

    if (existing && existing.status === "registered") {
      await prisma.eventRegistration.update({
        where: { id: existing.id },
        data: { status: "cancelled" },
      });
      const count = await prisma.eventRegistration.count({
        where: { eventId: event.id, status: "registered" },
      });
      return NextResponse.json({ isRegistered: false, attendeesCount: count });
    }

    const currentCount = await prisma.eventRegistration.count({
      where: { eventId: event.id, status: "registered" },
    });

    if (currentCount >= event.capacity) {
      return NextResponse.json(
        { error: "This event has reached maximum capacity." },
        { status: 409 }
      );
    }

    if (existing) {
      await prisma.eventRegistration.update({
        where: { id: existing.id },
        data: { status: "registered" },
      });
    } else {
      await prisma.eventRegistration.create({
        data: {
          eventId: event.id,
          userId: session.userId,
          status: "registered",
        },
      });
    }

    if (event.organizerId !== session.userId) {
      await prisma.notification.create({
        data: {
          userId: event.organizerId,
          actorId: session.userId,
          type: "event_rsvp",
          title: "New event RSVP",
          message: `${session.name} registered for ${event.title}.`,
          link: `/events/${event.id}`,
        },
      });
    }

    return NextResponse.json({
      isRegistered: true,
      attendeesCount: currentCount + 1,
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to update RSVP.");
  }
}
