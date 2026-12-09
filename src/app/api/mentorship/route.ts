import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getUsersWithProfiles,
  isNonEmptyId,
} from "@/lib/helpers";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requests = await prisma.mentorshipRequest.findMany({
      where: {
        OR: [{ menteeId: session.userId }, { mentorId: session.userId }],
      },
      orderBy: { createdAt: "desc" },
    });

    const userIds = Array.from(
      new Set(requests.flatMap((r) => [r.menteeId, r.mentorId]))
    );
    const usersMap = await getUsersWithProfiles(userIds);

    const incoming = [];
    const outgoing = [];

    for (const r of requests) {
      const item = {
        ...r,
        _id: r.id,
        mentee: usersMap.get(r.menteeId) || null,
        mentor: usersMap.get(r.mentorId) || null,
      };
      if (r.mentorId === session.userId) {
        incoming.push(item);
      } else {
        outgoing.push(item);
      }
    }

    return NextResponse.json({ incoming, outgoing });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load mentorship requests.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { mentorId, topic, message, preferredDate } = await req.json();
    if (!mentorId || !isNonEmptyId(mentorId)) {
      return NextResponse.json(
        { error: "Valid mentorId is required." },
        { status: 400 }
      );
    }

    if (mentorId === session.userId) {
      return NextResponse.json(
        { error: "You cannot request mentorship from yourself." },
        { status: 400 }
      );
    }

    if (!topic || !message) {
      return NextResponse.json(
        { error: "Topic and message are required." },
        { status: 400 }
      );
    }

    const mentor = await prisma.user.findUnique({
      where: { id: mentorId },
      select: { id: true },
    });
    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found." }, { status: 404 });
    }

    const created = await prisma.mentorshipRequest.create({
      data: {
        menteeId: session.userId,
        mentorId,
        topic: String(topic).trim(),
        message: String(message).trim(),
        preferredDate: String(preferredDate || "").trim(),
        status: "pending",
      },
    });

    await prisma.notification.create({
      data: {
        userId: mentorId,
        actorId: session.userId,
        type: "mentorship_request",
        title: "New mentorship session request",
        message: `${session.name} requested a 1:1 mentorship session on "${String(topic).trim()}".`,
        link: "/mentorship",
      },
    });

    return NextResponse.json(
      { request: { ...created, _id: created.id } },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to submit mentorship request.");
  }
}
