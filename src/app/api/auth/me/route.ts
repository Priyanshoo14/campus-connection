import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromCookies } from "@/lib/auth";
import { serializeUser } from "@/lib/helpers";

export async function GET() {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ user: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatar: true,
        program: true,
        batch: true,
        profileCompleted: true,
        createdAt: true,
        updatedAt: true,
        profile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ user: null });
    }

    const [unreadMessages, unreadNotifications, pendingConnections] =
      await Promise.all([
        prisma.message.count({
          where: { recipientId: user.id, read: false },
        }),
        prisma.notification.count({
          where: { userId: user.id, read: false },
        }),
        prisma.connection.count({
          where: { recipientId: user.id, status: "pending" },
        }),
      ]);

    return NextResponse.json({
      user: serializeUser(user),
      counts: {
        unreadMessages,
        unreadNotifications,
        pendingConnections,
      },
    });
  } catch (err) {
    console.error("Auth me error:", err);
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
