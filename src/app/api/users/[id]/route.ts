import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getConnectionStatesMap,
  isNonEmptyId,
  serializeUser,
} from "@/lib/helpers";
import { getReferenceDirectoryUsers, getReferencePostsPayload } from "@/lib/reference-fallback";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isNonEmptyId(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    if (id.startsWith("ref-")) {
      const refUser = getReferenceDirectoryUsers().find((u) => u.id === id);
      if (!refUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      const refPosts = getReferencePostsPayload("all").filter(
        (p) => p.author._id === id
      );
      return NextResponse.json({
        user: {
          ...refUser,
          connectionsCount: 28,
        },
        posts: refPosts,
        isReferencePreview: true,
      });
    }

    const session = await getSessionFromRequest(req);
    const user = await prisma.user.findUnique({
      where: { id },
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
        profile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const [connCount, posts, connStates] = await Promise.all([
      prisma.connection.count({
        where: {
          status: "accepted",
          OR: [{ requesterId: user.id }, { recipientId: user.id }],
        },
      }),
      prisma.post.findMany({
        where: { authorId: user.id },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { likes: { select: { userId: true } } },
      }),
      getConnectionStatesMap(session?.userId || null, [user.id]),
    ]);

    const connectionStatus = connStates.get(user.id) || { state: "none" };

    return NextResponse.json({
      user: {
        ...serializeUser(user),
        connectionsCount: connCount,
        connectionStatus,
      },
      posts: posts.map((p) => ({
        ...p,
        _id: p.id,
        likes: p.likes.map((l) => l.userId),
      })),
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load user profile.");
  }
}
