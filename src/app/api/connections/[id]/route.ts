import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, isNonEmptyId } from "@/lib/helpers";

export async function PATCH(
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
      return NextResponse.json(
        { error: "Invalid connection ID" },
        { status: 400 }
      );
    }

    const { action } = await req.json();
    if (!["accept", "reject", "remove"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const conn = await prisma.connection.findUnique({ where: { id } });
    if (!conn) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    const isRequester = conn.requesterId === session.userId;
    const isRecipient = conn.recipientId === session.userId;
    if (!isRequester && !isRecipient) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (action === "remove") {
      await prisma.connection.delete({ where: { id: conn.id } });
      return NextResponse.json({ state: "none" });
    }

    if (!isRecipient) {
      return NextResponse.json(
        { error: "Only the recipient can accept or reject." },
        { status: 403 }
      );
    }

    const nextStatus = action === "accept" ? "accepted" : "rejected";
    const updated = await prisma.connection.update({
      where: { id: conn.id },
      data: { status: nextStatus },
    });

    if (action === "accept") {
      await prisma.notification.create({
        data: {
          userId: conn.requesterId,
          actorId: session.userId,
          type: "connection_accepted",
          title: "Connection request accepted",
          message: `${session.name} accepted your connection request.`,
          link: `/profile/${session.userId}`,
        },
      });
    }

    return NextResponse.json({
      connection: { _id: updated.id, id: updated.id, status: updated.status },
      state: action === "accept" ? "connected" : "none",
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to update connection.");
  }
}
