import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse } from "@/lib/helpers";
import { getReferenceStatsPayload } from "@/lib/reference-fallback";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = (searchParams.get("category") || "").trim();
  const q = (searchParams.get("q") || "").trim();

  const buildRefGroups = () => {
    const groups = getReferenceStatsPayload().chapters.filter((g) => {
      if (category && g.category !== category) return false;
      if (q) {
        const lower = q.toLowerCase();
        const match =
          g.name.toLowerCase().includes(lower) ||
          g.description.toLowerCase().includes(lower) ||
          g.city.toLowerCase().includes(lower) ||
          g.program.toLowerCase().includes(lower);
        if (!match) return false;
      }
      return true;
    });
    return NextResponse.json({ groups, isReferencePreview: true });
  };

  try {
    const session = await getSessionFromRequest(req);

    const where: Prisma.GroupWhereInput = {};
    if (category) where.category = category;
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { city: { contains: q } },
        { program: { contains: q } },
      ];
    }

    const groups = await prisma.group.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { id: true, name: true, avatar: true } },
        members: { select: { userId: true } },
      },
    });

    if (groups.length === 0) {
      const anyGroups = await prisma.group.count();
      if (anyGroups === 0) return buildRefGroups();
    }

    return NextResponse.json({
      groups: groups.map((g) => {
        const memberIds = g.members.map((m) => m.userId);
        return {
          ...g,
          _id: g.id,
          membersCount: memberIds.length,
          isMember: session ? memberIds.includes(session.userId) : false,
        };
      }),
    });
  } catch {
    return buildRefGroups();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description, category, program, batch, city, coverUrl } =
      await req.json();

    if (!name || !description) {
      return NextResponse.json(
        { error: "Group name and description are required." },
        { status: 400 }
      );
    }

    const baseSlug = String(name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const group = await prisma.group.create({
      data: {
        name: String(name).trim(),
        slug,
        description: String(description).trim(),
        category: category || "Department",
        program: String(program || "").trim(),
        batch: String(batch || "").trim(),
        city: String(city || "").trim(),
        coverUrl: String(coverUrl || "").trim(),
        createdById: session.userId,
        members: {
          create: { userId: session.userId },
        },
      },
    });

    return NextResponse.json(
      {
        group: {
          ...group,
          _id: group.id,
          membersCount: 1,
          isMember: true,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to create community group.");
  }
}
