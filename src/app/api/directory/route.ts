import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  getConnectionStatesMap,
  serializeUser,
} from "@/lib/helpers";
import { getReferenceDirectoryUsers } from "@/lib/reference-fallback";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));
  const q = (searchParams.get("q") || "").trim();
  const program = (searchParams.get("program") || "").trim();
  const batch = (searchParams.get("batch") || "").trim();
  const role = (searchParams.get("role") || "").trim();
  const company = (searchParams.get("company") || "").trim();
  const city = (searchParams.get("city") || "").trim();

  const buildReferenceResponse = () => {
    const allRef = getReferenceDirectoryUsers();
    const filtered = allRef.filter((u) => {
      if (program && u.program !== program) return false;
      if (batch && u.batch !== batch) return false;
      if (role && u.role !== role) return false;
      if (
        company &&
        !u.profile.company.toLowerCase().includes(company.toLowerCase())
      ) {
        return false;
      }
      if (city && !u.profile.city.toLowerCase().includes(city.toLowerCase())) {
        return false;
      }
      if (q) {
        const lower = q.toLowerCase();
        const match =
          u.name.toLowerCase().includes(lower) ||
          u.profile.headline.toLowerCase().includes(lower) ||
          u.profile.company.toLowerCase().includes(lower) ||
          u.profile.jobTitle.toLowerCase().includes(lower) ||
          u.profile.city.toLowerCase().includes(lower) ||
          u.profile.skills.some((s) => s.toLowerCase().includes(lower));
        if (!match) return false;
      }
      return true;
    });

    const total = filtered.length;
    const paged = filtered.slice((page - 1) * limit, page * limit);
    return NextResponse.json({
      isReferencePreview: true,
      items: paged,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      filters: {
        companies: Array.from(new Set(allRef.map((u) => u.profile.company))).sort(),
        cities: Array.from(new Set(allRef.map((u) => u.profile.city))).sort(),
        batches: Array.from(new Set(allRef.map((u) => u.batch))).sort().reverse(),
      },
    });
  };

  try {
    const session = await getSessionFromRequest(req);

    const where: Prisma.UserWhereInput = {
      status: "approved",
      role: { not: "admin" },
    };
    if (program) where.program = program;
    if (batch) where.batch = batch;
    if (role && ["student", "alumni", "faculty"].includes(role)) {
      where.role = role;
    }

    const profileWhere: Prisma.ProfileWhereInput = {};
    if (company) {
      profileWhere.company = { contains: company };
    }
    if (city) {
      profileWhere.city = { contains: city };
    }

    if (q) {
      where.AND = [
        ...(Object.keys(profileWhere).length > 0 ? [{ profile: profileWhere }] : []),
        {
          OR: [
            { name: { contains: q } },
            { profile: { headline: { contains: q } } },
            { profile: { company: { contains: q } } },
            { profile: { jobTitle: { contains: q } } },
            { profile: { city: { contains: q } } },
            { profile: { skills: { contains: q } } },
          ],
        },
      ];
    } else if (Object.keys(profileWhere).length > 0) {
      where.profile = profileWhere;
    }

    const [total, users, distinctCompanies, distinctCities, distinctBatches] =
      await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({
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
            profileCompleted: true,
            createdAt: true,
            profile: true,
          },
          orderBy: [{ role: "asc" }, { createdAt: "desc" }],
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.profile.findMany({
          where: { company: { not: "" } },
          distinct: ["company"],
          select: { company: true },
        }),
        prisma.profile.findMany({
          where: { city: { not: "" } },
          distinct: ["city"],
          select: { city: true },
        }),
        prisma.user.findMany({
          where: { status: "approved", batch: { not: "" } },
          distinct: ["batch"],
          select: { batch: true },
        }),
      ]);

    if (total === 0) {
      const anyUsers = await prisma.user.count();
      if (anyUsers === 0) {
        return buildReferenceResponse();
      }
    }

    const userIds = users.map((u) => u.id);
    const connStates = await getConnectionStatesMap(
      session?.userId || null,
      userIds
    );

    const items = users.map((u) => ({
      ...serializeUser(u),
      connectionStatus: connStates.get(u.id) || { state: "none" },
    }));

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      filters: {
        companies: distinctCompanies.map((c) => c.company).filter(Boolean).sort(),
        cities: distinctCities.map((c) => c.city).filter(Boolean).sort(),
        batches: distinctBatches
          .map((b) => b.batch)
          .filter(Boolean)
          .sort()
          .reverse(),
      },
    });
  } catch {
    return buildReferenceResponse();
  }
}
