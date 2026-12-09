import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getUsersWithProfiles,
  isNonEmptyId,
} from "@/lib/helpers";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isNonEmptyId(id)) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const comments = await prisma.postComment.findMany({
      where: { postId: id },
      orderBy: { createdAt: "asc" },
    });

    const authorIds = Array.from(new Set(comments.map((c) => c.authorId)));
    const usersMap = await getUsersWithProfiles(authorIds);

    return NextResponse.json({
      comments: comments.map((c) => ({
        _id: c.id,
        id: c.id,
        postId: c.postId,
        content: c.content,
        createdAt: c.createdAt,
        author: usersMap.get(c.authorId) || null,
      })),
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load comments.");
  }
}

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

    const { content } = await req.json();
    if (!content || !String(content).trim()) {
      return NextResponse.json(
        { error: "Comment cannot be empty." },
        { status: 400 }
      );
    }

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const [comment, updatedPost] = await prisma.$transaction([
      prisma.postComment.create({
        data: {
          postId: post.id,
          authorId: session.userId,
          content: String(content).trim(),
        },
      }),
      prisma.post.update({
        where: { id: post.id },
        data: { commentsCount: { increment: 1 } },
      }),
    ]);

    if (post.authorId !== session.userId) {
      await prisma.notification.create({
        data: {
          userId: post.authorId,
          actorId: session.userId,
          type: "post_comment",
          title: "New comment on your post",
          message: `${session.name} commented: "${String(content).trim().slice(0, 60)}"`,
          link: "/",
        },
      });
    }

    const usersMap = await getUsersWithProfiles([session.userId]);

    return NextResponse.json(
      {
        comment: {
          _id: comment.id,
          id: comment.id,
          postId: comment.postId,
          content: comment.content,
          createdAt: comment.createdAt,
          author: usersMap.get(session.userId) || null,
        },
        commentsCount: updatedPost.commentsCount,
      },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to add comment.");
  }
}
