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

    const { searchParams } = new URL(req.url);
    const withUserId = searchParams.get("with");

    if (withUserId && isNonEmptyId(withUserId)) {
      await prisma.message.updateMany({
        where: {
          senderId: withUserId,
          recipientId: session.userId,
          read: false,
        },
        data: { read: true },
      });

      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: session.userId, recipientId: withUserId },
            { senderId: withUserId, recipientId: session.userId },
          ],
        },
        orderBy: { createdAt: "asc" },
        take: 200,
      });

      const partnerMap = await getUsersWithProfiles([withUserId]);

      return NextResponse.json({
        partner: partnerMap.get(withUserId) || null,
        messages: messages.map((m) => ({ ...m, _id: m.id })),
      });
    }

    const [recentMessages, acceptedConns] = await Promise.all([
      prisma.message.findMany({
        where: {
          OR: [
            { senderId: session.userId },
            { recipientId: session.userId },
          ],
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.connection.findMany({
        where: {
          status: "accepted",
          OR: [
            { requesterId: session.userId },
            { recipientId: session.userId },
          ],
        },
      }),
    ]);

    const partnerIdsSet = new Set<string>();
    const lastMessageByPartner = new Map<
      string,
      { content: string; createdAt: Date; senderId: string }
    >();
    const unreadCountByPartner = new Map<string, number>();

    for (const m of recentMessages) {
      const partnerId =
        m.senderId === session.userId ? m.recipientId : m.senderId;
      partnerIdsSet.add(partnerId);

      if (!lastMessageByPartner.has(partnerId)) {
        lastMessageByPartner.set(partnerId, {
          content: m.content,
          createdAt: m.createdAt,
          senderId: m.senderId,
        });
      }

      if (m.recipientId === session.userId && !m.read) {
        unreadCountByPartner.set(
          partnerId,
          (unreadCountByPartner.get(partnerId) || 0) + 1
        );
      }
    }

    for (const c of acceptedConns) {
      const partnerId =
        c.requesterId === session.userId ? c.recipientId : c.requesterId;
      partnerIdsSet.add(partnerId);
    }

    const partnerIds = Array.from(partnerIdsSet);
    const usersMap = await getUsersWithProfiles(partnerIds);

    const conversations = partnerIds
      .map((pid) => {
        const user = usersMap.get(pid);
        if (!user) return null;
        return {
          user,
          lastMessage: lastMessageByPartner.get(pid) || null,
          unreadCount: unreadCountByPartner.get(pid) || 0,
        };
      })
      .filter((c): c is NonNullable<typeof c> => c !== null)
      .sort((a, b) => {
        const tA = a.lastMessage
          ? new Date(a.lastMessage.createdAt).getTime()
          : 0;
        const tB = b.lastMessage
          ? new Date(b.lastMessage.createdAt).getTime()
          : 0;
        return tB - tA;
      });

    return NextResponse.json({ conversations });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load messages.");
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { recipientId, content } = await req.json();
    if (!recipientId || !isNonEmptyId(recipientId)) {
      return NextResponse.json(
        { error: "Valid recipientId is required." },
        { status: 400 }
      );
    }

    if (!content || !String(content).trim()) {
      return NextResponse.json(
        { error: "Message content cannot be empty." },
        { status: 400 }
      );
    }

    if (recipientId === session.userId) {
      return NextResponse.json(
        { error: "Cannot message yourself." },
        { status: 400 }
      );
    }

    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      select: { id: true },
    });
    if (!recipient) {
      return NextResponse.json(
        { error: "Recipient not found." },
        { status: 404 }
      );
    }

    const msg = await prisma.message.create({
      data: {
        senderId: session.userId,
        recipientId,
        content: String(content).trim(),
        read: false,
      },
    });

    await prisma.notification.create({
      data: {
        userId: recipientId,
        actorId: session.userId,
        type: "message",
        title: `New message from ${session.name}`,
        message: String(content).trim().slice(0, 80),
        link: `/messages?with=${session.userId}`,
      },
    });

    return NextResponse.json(
      { message: { ...msg, _id: msg.id } },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to send message.");
  }
}
