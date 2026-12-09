import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromCookies } from "@/lib/auth";
import { getConnectionStatesMap, parseStringList } from "@/lib/helpers";
import { getReferenceStatsPayload } from "@/lib/reference-fallback";

export async function GET() {
  try {
    const session = await getSessionFromCookies();

    const [
      alumniCount,
      companies,
      upcomingEventsCount,
      activeReferralsCount,
      spotlightProfiles,
      upcomingEvents,
      trendingJobs,
      topGroups,
    ] = await Promise.all([
      prisma.user.count({ where: { role: "alumni", status: "approved" } }),
      prisma.profile.findMany({
        where: { company: { not: "" } },
        distinct: ["company"],
        select: { company: true },
      }),
      prisma.event.count({
        where: { date: { gte: new Date() }, isPublic: true },
      }),
      prisma.job.count({ where: { isActive: true, referralAvailable: true } }),
      prisma.profile.findMany({
        where: {
          company: { not: "" },
          user: { role: "alumni", status: "approved" },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true,
              program: true,
              batch: true,
              role: true,
            },
          },
        },
        orderBy: [{ experienceYears: "desc" }, { updatedAt: "desc" }],
        take: 4,
      }),
      prisma.event.findMany({
        where: { isPublic: true, date: { gte: new Date() } },
        orderBy: { date: "asc" },
        take: 3,
        include: {
          registrations: {
            where: { status: "registered" },
            select: { userId: true },
          },
        },
      }),
      prisma.job.findMany({
        where: { isActive: true },
        orderBy: [{ referralAvailable: "desc" }, { createdAt: "desc" }],
        take: 4,
        include: {
          postedBy: {
            select: {
              id: true,
              name: true,
              avatar: true,
              role: true,
              program: true,
              batch: true,
            },
          },
        },
      }),
      prisma.group.findMany({
        orderBy: { createdAt: "asc" },
        take: 5,
        include: { _count: { select: { members: true } } },
      }),
    ]);

    if (alumniCount === 0 && upcomingEventsCount === 0) {
      return NextResponse.json(getReferenceStatsPayload());
    }

    const spIds = spotlightProfiles.map((p) => p.user.id);
    const connStates = await getConnectionStatesMap(
      session?.userId || null,
      spIds
    );

    const spotlight = spotlightProfiles.map((p) => ({
      _id: p.user.id,
      id: p.user.id,
      name: p.user.name,
      avatar: p.user.avatar,
      program: p.user.program,
      batch: p.user.batch,
      role: p.user.role,
      headline: p.headline,
      company: p.company,
      jobTitle: p.jobTitle,
      city: p.city,
      isMentor: p.isMentor,
      connectionStatus: connStates.get(p.user.id) || { state: "none" },
    }));

    return NextResponse.json({
      metrics: {
        alumniConnected: alumniCount,
        partnerCompanies: companies.filter((c) => Boolean(c.company)).length,
        upcomingEvents: upcomingEventsCount,
        activeReferrals: activeReferralsCount,
      },
      spotlight,
      upcomingEvents: upcomingEvents.map((e) => ({
        _id: e.id,
        id: e.id,
        organizerId: e.organizerId,
        title: e.title,
        date: e.date,
        location: e.location,
        eventType: e.eventType,
        capacity: e.capacity,
        attendeesCount: e.registrations.length,
        isRegistered: session
          ? e.registrations.some((r) => r.userId === session.userId)
          : false,
      })),
      trendingReferrals: trendingJobs.map((j) => ({
        ...j,
        _id: j.id,
        skills: parseStringList(j.skills),
      })),
      chapters: topGroups.map((g) => ({
        _id: g.id,
        id: g.id,
        name: g.name,
        slug: g.slug,
        category: g.category,
        membersCount: g._count.members,
      })),
    });
  } catch (err) {
    console.error("Stats error:", err);
    return NextResponse.json(getReferenceStatsPayload());
  }
}
