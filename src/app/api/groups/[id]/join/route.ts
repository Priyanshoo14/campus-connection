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
      return NextResponse.json({ error: "Invalid group ID" }, { status: 400 });
    }

    const group = await prisma.group.findUnique({ where: { id } });
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    const existing = await prisma.groupMember.findUnique({
      where: {
        groupId_userId: { groupId: group.id, userId: session.userId },
      },
    });

    let isMember = false;
    if (existing) {
      await prisma.groupMember.delete({ where: { id: existing.id } });
      isMember = false;
    } else {
      await prisma.groupMember.create({
        data: { groupId: group.id, userId: session.userId },
      });
      isMember = true;
    }

    const membersCount = await prisma.groupMember.count({
      where: { groupId: group.id },
    });

    return NextResponse.json({ isMember, membersCount });
  } catch (err) {
    return dbErrorResponse(err, "Failed to update group membership.");
  }
}
