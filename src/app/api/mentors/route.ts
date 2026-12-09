import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serializeUser } from "@/lib/helpers";
import { getReferenceDirectoryUsers } from "@/lib/reference-fallback";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const topic = (searchParams.get("topic") || "").trim();
  const q = (searchParams.get("q") || "").trim();

  const buildRefMentors = () => {
    const mentors = getReferenceDirectoryUsers().filter((u) => {
      if (!u.profile.isMentor) return false;
      if (topic && !u.profile.mentorTopics.includes(topic)) return false;
      if (q) {
        const lower = q.toLowerCase();
        const match =
          u.name.toLowerCase().includes(lower) ||
          u.profile.company.toLowerCase().includes(lower) ||
          u.profile.headline.toLowerCase().includes(lower) ||
          u.profile.mentorBio.toLowerCase().includes(lower) ||
          u.profile.skills.some((s) => s.toLowerCase().includes(lower)) ||
          u.profile.mentorTopics.some((t) => t.toLowerCase().includes(lower));
        if (!match) return false;
      }
      return true;
    });
    return NextResponse.json({ mentors, isReferencePreview: true });
  };

  try {

    const profileWhere: Prisma.ProfileWhereInput = { isMentor: true };
    if (topic) {
      profileWhere.mentorTopics = { contains: topic };
    }

    const where: Prisma.UserWhereInput = {
      status: "approved",
      profile: profileWhere,
    };

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { profile: { headline: { contains: q } } },
        { profile: { company: { contains: q } } },
        { profile: { mentorBio: { contains: q } } },
        { profile: { skills: { contains: q } } },
        { profile: { mentorTopics: { contains: q } } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatar: true,
        program: true,
        batch: true,
        profile: true,
      },
      orderBy: { createdAt: "desc" },
    });

    if (users.length === 0) {
      const anyUsers = await prisma.user.count();
      if (anyUsers === 0) {
        return buildRefMentors();
      }
    }

    return NextResponse.json({
      mentors: users.map((u) => serializeUser(u)),
    });
  } catch {
    return buildRefMentors();
  }
}
