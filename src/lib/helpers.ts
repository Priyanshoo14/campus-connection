import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import type { ConnectionState } from "./format";

export function isNonEmptyId(id: string): boolean {
  return typeof id === "string" && id.trim().length > 0;
}

export function parseStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map(String).filter(Boolean);
      }
    } catch {
      return trimmed
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function serializeProfile<
  T extends { id: string; skills?: unknown; mentorTopics?: unknown },
>(profile: T) {
  return {
    ...profile,
    _id: profile.id,
    skills: parseStringList(profile.skills),
    mentorTopics: parseStringList(profile.mentorTopics),
  };
}

export function serializeUser<T extends { id: string }>(
  user: T & {
    passwordHash?: string;
    profile?: ({ id: string; skills?: unknown; mentorTopics?: unknown } & Record<string, unknown>) | null;
  }
) {
  const rest = { ...user } as Record<string, unknown>;
  delete rest.passwordHash;
  if (user.profile) {
    rest.profile = serializeProfile(user.profile);
  }
  return {
    ...rest,
    _id: user.id,
  };
}

export async function getUsersWithProfiles(userIds: string[]) {
  const uniqueIds = Array.from(new Set(userIds.filter(Boolean)));
  if (!uniqueIds.length) return new Map<string, Record<string, unknown>>();

  const users = await prisma.user.findMany({
    where: { id: { in: uniqueIds } },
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

  const map = new Map<string, Record<string, unknown>>();
  for (const u of users) {
    map.set(u.id, serializeUser(u));
  }
  return map;
}

export async function getConnectionStatesMap(
  currentUserId: string | null,
  targetUserIds: string[]
): Promise<Map<string, { state: ConnectionState; connectionId?: string }>> {
  const map = new Map<
    string,
    { state: ConnectionState; connectionId?: string }
  >();
  if (!currentUserId || !targetUserIds.length) return map;

  const validTargets = Array.from(
    new Set(targetUserIds.filter((id) => Boolean(id) && id !== currentUserId))
  );

  for (const id of targetUserIds) {
    map.set(id, { state: id === currentUserId ? "self" : "none" });
  }

  if (!validTargets.length) return map;

  const conns = await prisma.connection.findMany({
    where: {
      OR: [
        { requesterId: currentUserId, recipientId: { in: validTargets } },
        { recipientId: currentUserId, requesterId: { in: validTargets } },
      ],
    },
  });

  for (const c of conns) {
    const otherId =
      c.requesterId === currentUserId ? c.recipientId : c.requesterId;

    if (c.status === "accepted") {
      map.set(otherId, { state: "connected", connectionId: c.id });
    } else if (c.status === "pending") {
      map.set(otherId, {
        state:
          c.requesterId === currentUserId ? "pending_sent" : "pending_received",
        connectionId: c.id,
      });
    } else {
      map.set(otherId, { state: "none", connectionId: c.id });
    }
  }

  return map;
}

export function dbErrorResponse(err: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, err);
  const msg = (err as Error)?.message || "";
  if (
    msg.includes("DATABASE_URL") ||
    msg.includes("Environment variable not found")
  ) {
    return NextResponse.json(
      {
        error:
          "SQLite database is not configured: add DATABASE_URL=\"file:./dev.db\" to .env and restart the server.",
      },
      { status: 503 }
    );
  }
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
