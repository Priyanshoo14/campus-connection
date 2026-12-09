import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse } from "@/lib/helpers";
import { getReferenceStatsPayload } from "@/lib/reference-fallback";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = (searchParams.get("category") || "").trim();
  const eventType = (searchParams.get("eventType") || "").trim();
  const filterMode = searchParams.get("filter") || "upcoming";

  const buildRefEvents = () => {
    const events = getReferenceStatsPayload().upcomingEvents.filter((e) => {
      if (category && e.category !== category) return false;
      if (eventType && e.eventType !== eventType) return false;
      if (filterMode === "past") return false;
      return true;
    });
    return NextResponse.json({ events, isReferencePreview: true });
  };

  try {
    const session = await getSessionFromRequest(req);

    const where: Prisma.EventWhereInput = {};
    if (category) where.category = category;
    if (eventType) where.eventType = eventType;
    if (filterMode === "upcoming") {
      where.date = { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) };
    } else if (filterMode === "past") {
      where.date = { lt: new Date() };
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { date: filterMode === "past" ? "desc" : "asc" },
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
          select: { userId: true },
        },
      },
    });

    if (events.length === 0) {
      const anyEvents = await prisma.event.count();
      if (anyEvents === 0) return buildRefEvents();
    }

    return NextResponse.json({
      events: events.map((e) => ({
        ...e,
        _id: e.id,
        organizerId: e.organizer
          ? { ...e.organizer, _id: e.organizer.id }
          : e.organizerId,
        attendeesCount: e.registrations.length,
        isRegistered: session
          ? e.registrations.some((r) => r.userId === session.userId)
          : false,
      })),
    });
  } catch {
    return buildRefEvents();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      description,
      eventType,
      category,
      date,
      endDate,
      location,
      meetingLink,
      bannerUrl,
      capacity,
      isPublic,
    } = body;

    if (!title || !description || !date || !location) {
      return NextResponse.json(
        { error: "Title, description, date, and location are required." },
        { status: 400 }
      );
    }

    const event = await prisma.event.create({
      data: {
        organizerId: session.userId,
        title: String(title).trim(),
        description: String(description).trim(),
        eventType: eventType || "In-Person",
        category: category || "Campus Meet",
        date: new Date(date),
        endDate: endDate ? new Date(endDate) : null,
        location: String(location).trim(),
        meetingLink: String(meetingLink || "").trim(),
        bannerUrl: String(bannerUrl || "").trim(),
        capacity: Math.max(1, Number(capacity) || 100),
        isPublic: isPublic !== false,
      },
    });

    return NextResponse.json(
      { event: { ...event, _id: event.id } },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to create event.");
  }
}
