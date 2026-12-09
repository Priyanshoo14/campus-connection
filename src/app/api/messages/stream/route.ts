import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { isNonEmptyId } from "@/lib/helpers";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const withUserId = searchParams.get("with");
  const encoder = new TextEncoder();

  let closed = false;
  req.signal.addEventListener("abort", () => {
    closed = true;
  });

  const stream = new ReadableStream({
    async start(controller) {
      let lastCheck = new Date(Date.now() - 2000);

      const push = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          closed = true;
        }
      };

      push("connected", { ok: true });

      const tick = async () => {
        if (closed) return;
        try {
          const unreadCount = await prisma.message.count({
            where: { recipientId: session.userId, read: false },
          });
          push("unread", { unreadCount });

          if (withUserId && isNonEmptyId(withUserId)) {
            const newer = await prisma.message.findMany({
              where: {
                createdAt: { gt: lastCheck },
                OR: [
                  { senderId: session.userId, recipientId: withUserId },
                  { senderId: withUserId, recipientId: session.userId },
                ],
              },
              orderBy: { createdAt: "asc" },
            });

            if (newer.length > 0) {
              lastCheck = new Date(newer[newer.length - 1].createdAt);
              await prisma.message.updateMany({
                where: {
                  senderId: withUserId,
                  recipientId: session.userId,
                  read: false,
                },
                data: { read: true },
              });
              push("messages", {
                messages: newer.map((m) => ({ ...m, _id: m.id })),
              });
            }
          }
        } catch {
          // Ignore transient tick errors
        }
      };

      const interval = setInterval(tick, 2500);
      await tick();

      const closeTimer = setTimeout(() => {
        clearInterval(interval);
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // ignore
          }
        }
      }, 55000);

      req.signal.addEventListener("abort", () => {
        clearInterval(interval);
        clearTimeout(closeTimer);
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
