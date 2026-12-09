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
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const existing = await prisma.postLike.findUnique({
      where: {
        postId_userId: { postId: post.id, userId: session.userId },
      },
    });

    let isLiked = false;
    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      isLiked = false;
    } else {
      await prisma.postLike.create({
        data: { postId: post.id, userId: session.userId },
      });
      isLiked = true;
      if (post.authorId !== session.userId) {
        await prisma.notification.create({
          data: {
            userId: post.authorId,
            actorId: session.userId,
            type: "post_like",
            title: "New like on your post",
            message: `${session.name} liked your post.`,
            link: "/",
          },
        });
      }
    }

    const likesCount = await prisma.postLike.count({
      where: { postId: post.id },
    });

    return NextResponse.json({ isLiked, likesCount });
  } catch (err) {
    return dbErrorResponse(err, "Failed to toggle like.");
  }
}
