import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getConnectionStatesMap,
  getUsersWithProfiles,
  isNonEmptyId,
} from "@/lib/helpers";
import { getReferencePostsPayload } from "@/lib/reference-fallback";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tab = searchParams.get("tab") || "all";
  const groupId = searchParams.get("groupId");
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(30, Math.max(1, Number(searchParams.get("limit") || 15)));

  try {
    const session = await getSessionFromRequest(req);

    const where: Prisma.PostWhereInput = {};
    if (groupId && isNonEmptyId(groupId)) {
      where.groupId = groupId;
    }

    if (tab === "mentors_corner") {
      where.OR = [
        { category: "mentors_corner" },
        { author: { profile: { isMentor: true } } },
      ];
    } else if (tab === "milestone") {
      where.category = "milestone";
    } else if (tab === "hiring_referral") {
      where.category = "hiring_referral";
    } else if (tab === "following" && session) {
      const acceptedConns = await prisma.connection.findMany({
        where: {
          status: "accepted",
          OR: [
            { requesterId: session.userId },
            { recipientId: session.userId },
          ],
        },
        select: { requesterId: true, recipientId: true },
      });
      const friendIds = acceptedConns.map((c) =>
        c.requesterId === session.userId ? c.recipientId : c.requesterId
      );
      where.authorId = { in: [...friendIds, session.userId] };
    }

    let posts = await prisma.post.findMany({
      where,
      orderBy:
        tab === "trending"
          ? [{ commentsCount: "desc" }, { createdAt: "desc" }]
          : [{ isPinned: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * limit,
      take: limit,
      include: {
        likes: { select: { userId: true } },
      },
    });

    if (tab === "trending") {
      posts = [...posts].sort(
        (a, b) =>
          b.likes.length +
          b.commentsCount -
          (a.likes.length + a.commentsCount)
      );
    }

    if (posts.length === 0 && tab === "all" && page === 1 && !groupId) {
      const totalUsers = await prisma.user.count();
      if (totalUsers === 0) {
        return NextResponse.json({
          posts: getReferencePostsPayload(tab),
          isReferencePreview: true,
        });
      }
    }

    const authorIds = Array.from(new Set(posts.map((p) => p.authorId)));
    const [usersMap, connStates] = await Promise.all([
      getUsersWithProfiles(authorIds),
      getConnectionStatesMap(session?.userId || null, authorIds),
    ]);

    const items = posts.map((p) => {
      const likesArr = p.likes.map((l) => l.userId);
      return {
        _id: p.id,
        id: p.id,
        content: p.content,
        imageUrl: p.imageUrl,
        category: p.category,
        groupId: p.groupId,
        likesCount: likesArr.length,
        isLiked: session ? likesArr.includes(session.userId) : false,
        commentsCount: p.commentsCount,
        isPinned: p.isPinned,
        createdAt: p.createdAt,
        author: usersMap.get(p.authorId) || null,
        connectionStatus: connStates.get(p.authorId) || { state: "none" },
      };
    });

    return NextResponse.json({ posts: items });
  } catch {
    return NextResponse.json({
      posts: getReferencePostsPayload(tab),
      isReferencePreview: true,
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { content, imageUrl, category, groupId } = await req.json();

    if (!content || !String(content).trim()) {
      return NextResponse.json(
        { error: "Post content cannot be empty." },
        { status: 400 }
      );
    }

    const validCategories = [
      "update",
      "mentors_corner",
      "milestone",
      "hiring_referral",
    ] as const;
    const postCategory = validCategories.includes(category)
      ? (category as (typeof validCategories)[number])
      : "update";

    const created = await prisma.post.create({
      data: {
        authorId: session.userId,
        content: String(content).trim(),
        imageUrl: imageUrl ? String(imageUrl).trim() : "",
        category: postCategory,
        groupId: groupId && isNonEmptyId(groupId) ? groupId : null,
      },
    });

    const usersMap = await getUsersWithProfiles([session.userId]);

    return NextResponse.json(
      {
        post: {
          _id: created.id,
          id: created.id,
          content: created.content,
          imageUrl: created.imageUrl,
          category: created.category,
          groupId: created.groupId,
          likesCount: 0,
          isLiked: false,
          commentsCount: 0,
          isPinned: false,
          createdAt: created.createdAt,
          author: usersMap.get(session.userId) || null,
          connectionStatus: { state: "self" },
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to publish post.");
  }
}
