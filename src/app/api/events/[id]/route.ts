import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getUsersWithProfiles,
  isNonEmptyId,
} from "@/lib/helpers";
import { getReferenceDirectoryUsers, getReferenceStatsPayload } from "@/lib/reference-fallback";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isNonEmptyId(id)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    if (id.startsWith("ref-")) {
      const refEvent = getReferenceStatsPayload().upcomingEvents.find(
        (e) => e.id === id
      );
      if (!refEvent) {
        return NextResponse.json({ error: "Event not found" }, { status: 404 });
      }
      return NextResponse.json({
        event: refEvent,
        attendees: getReferenceDirectoryUsers().slice(0, 6),
        isReferencePreview: true,
      });
    }

    const session = await getSessionFromRequest(req);
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        organizer: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true,
            program: true,
            batch: true,
          },
        },
        registrations: {
          where: { status: "registered" },
          orderBy: { createdAt: "desc" },
          select: { userId: true },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const attendeeIds = event.registrations.map((r) => r.userId);
    const usersMap = await getUsersWithProfiles(attendeeIds);
    const isRegistered = session
      ? attendeeIds.includes(session.userId)
      : false;

    return NextResponse.json({
      event: {
        ...event,
        _id: event.id,
        organizerId: event.organizer
          ? { ...event.organizer, _id: event.organizer.id }
          : event.organizerId,
        attendeesCount: attendeeIds.length,
        isRegistered,
      },
      attendees: attendeeIds
        .map((uid) => usersMap.get(uid))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load event.");
  }
}

export async function DELETE(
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

    if (event.organizerId !== session.userId && session.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.event.delete({ where: { id: event.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err, "Failed to delete event.");
  }
}
