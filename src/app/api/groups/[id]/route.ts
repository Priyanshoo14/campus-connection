import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getConnectionStatesMap,
  getUsersWithProfiles,
} from "@/lib/helpers";
import {
  getReferenceDirectoryUsers,
  getReferencePostsPayload,
  getReferenceStatsPayload,
} from "@/lib/reference-fallback";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (id.startsWith("ref-")) {
      const refGroup = getReferenceStatsPayload().chapters.find(
        (g) => g.id === id || g.slug === id
      );
      if (!refGroup) {
        return NextResponse.json({ error: "Group not found" }, { status: 404 });
      }
      return NextResponse.json({
        group: refGroup,
        members: getReferenceDirectoryUsers().slice(0, 6),
        posts: getReferencePostsPayload("all").slice(0, 2),
        isReferencePreview: true,
      });
    }

    const session = await getSessionFromRequest(req);

    const group = await prisma.group.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        createdBy: { select: { id: true, name: true, avatar: true } },
        members: { select: { userId: true } },
      },
    });

    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const memberIds = group.members.map((m) => m.userId);
    const [membersMap, posts] = await Promise.all([
      getUsersWithProfiles(memberIds.slice(0, 50)),
      prisma.post.findMany({
        where: { groupId: group.id },
        orderBy: { createdAt: "desc" },
        take: 30,
        include: { likes: { select: { userId: true } } },
      }),
    ]);

    const authorIds = Array.from(new Set(posts.map((p) => p.authorId)));
    const [authorsMap, connStates] = await Promise.all([
      getUsersWithProfiles(authorIds),
      getConnectionStatesMap(session?.userId || null, authorIds),
    ]);

    return NextResponse.json({
      group: {
        ...group,
        _id: group.id,
        membersCount: memberIds.length,
        isMember: session ? memberIds.includes(session.userId) : false,
      },
      members: memberIds
        .map((mid) => membersMap.get(mid))
        .filter((m): m is NonNullable<typeof m> => Boolean(m)),
      posts: posts.map((p) => {
        const likesArr = p.likes.map((l) => l.userId);
        return {
          _id: p.id,
          id: p.id,
          content: p.content,
          imageUrl: p.imageUrl,
          category: p.category,
          groupId: group.id,
          likesCount: likesArr.length,
          isLiked: session ? likesArr.includes(session.userId) : false,
          commentsCount: p.commentsCount,
          createdAt: p.createdAt,
          author: authorsMap.get(p.authorId) || null,
          connectionStatus: connStates.get(p.authorId) || { state: "none" },
        };
      }),
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load group.");
  }
}
