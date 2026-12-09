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

    const conns = await prisma.connection.findMany({
      where: {
        OR: [
          { requesterId: session.userId },
          { recipientId: session.userId },
        ],
      },
      orderBy: { updatedAt: "desc" },
    });

    const otherIds = conns.map((c) =>
      c.requesterId === session.userId ? c.recipientId : c.requesterId
    );
    const usersMap = await getUsersWithProfiles(otherIds);

    const accepted: unknown[] = [];
    const incoming: unknown[] = [];
    const outgoing: unknown[] = [];

    for (const c of conns) {
      const isRequester = c.requesterId === session.userId;
      const otherId = isRequester ? c.recipientId : c.requesterId;
      const otherUser = usersMap.get(otherId);
      if (!otherUser) continue;

      const entry = {
        _id: c.id,
        id: c.id,
        status: c.status,
        message: c.message,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
        user: otherUser,
      };

      if (c.status === "accepted") {
        accepted.push(entry);
      } else if (c.status === "pending") {
        if (isRequester) outgoing.push(entry);
        else incoming.push(entry);
      }
    }

    return NextResponse.json({ accepted, incoming, outgoing });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load connections.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { recipientId, message } = await req.json();
    if (!recipientId || !isNonEmptyId(recipientId)) {
      return NextResponse.json(
        { error: "Valid recipient ID is required." },
        { status: 400 }
      );
    }

    if (recipientId === session.userId) {
      return NextResponse.json(
        { error: "You cannot connect with yourself." },
        { status: 400 }
      );
    }

    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { id: true },
    });
    if (!recipient) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const existing = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: session.userId, recipientId },
          { requesterId: recipientId, recipientId: session.userId },
        ],
      },
    });

    if (existing) {
      if (existing.status === "rejected") {
        const updated = await prisma.connection.update({
          where: { id: existing.id },
          data: {
            requesterId: session.userId,
            recipientId,
            status: "pending",
            message: String(message || "").trim(),
          },
        });
        return NextResponse.json({
          connection: { _id: updated.id, id: updated.id, status: updated.status },
          state: "pending_sent",
        });
      }

      return NextResponse.json({
        connection: { _id: existing.id, id: existing.id, status: existing.status },
        state:
          existing.status === "accepted"
            ? "connected"
            : existing.requesterId === session.userId
              ? "pending_sent"
              : "pending_received",
      });
    }

    const created = await prisma.connection.create({
      data: {
        requesterId: session.userId,
        recipientId,
        status: "pending",
        message: String(message || "").trim(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: recipientId,
        actorId: session.userId,
        type: "connection_request",
        title: "New connection request",
        message: `${session.name} wants to connect with you on AlumniConnect.`,
        link: "/connections",
      },
    });

    return NextResponse.json(
      {
        connection: { _id: created.id, id: created.id, status: created.status },
        state: "pending_sent",
      },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to send connection request.");
  }
}
