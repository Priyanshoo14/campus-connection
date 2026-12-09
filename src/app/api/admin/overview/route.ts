import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, serializeUser } from "@/lib/helpers";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [
      totalUsers,
      pendingUsers,
      allUsers,
      totalPosts,
      totalJobs,
      totalEvents,
      totalGroups,
      totalConnections,
      totalMentorships,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.findMany({
        where: { status: "pending" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          avatar: true,
          program: true,
          batch: true,
          createdAt: true,
          profile: true,
        },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          avatar: true,
          program: true,
          batch: true,
          createdAt: true,
          profile: true,
        },
      }),
      prisma.post.count(),
      prisma.job.count(),
      prisma.event.count(),
      prisma.group.count(),
      prisma.connection.count({ where: { status: "accepted" } }),
      prisma.mentorshipRequest.count(),
    ]);

    const roleBreakdown = {
      alumni: allUsers.filter((u) => u.role === "alumni").length,
      student: allUsers.filter((u) => u.role === "student").length,
      faculty: allUsers.filter((u) => u.role === "faculty").length,
      admin: allUsers.filter((u) => u.role === "admin").length,
    };

    return NextResponse.json({
      stats: {
        totalUsers,
        pendingApprovals: pendingUsers.length,
        totalPosts,
        totalJobs,
        totalEvents,
        totalGroups,
        totalConnections,
        totalMentorships,
        roleBreakdown,
      },
      pendingUsers: pendingUsers.map((u) => serializeUser(u)),
      users: allUsers.map((u) => serializeUser(u)),
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load admin overview.");
  }
}
