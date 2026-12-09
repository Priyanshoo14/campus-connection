import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse } from "@/lib/helpers";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [
      connectionsCount,
      pendingRequestsCount,
      unreadMessagesCount,
      mentorshipCount,
      myApplications,
      myEvents,
      myGroupLinks,
      myPostsCount,
      recentNotifications,
      postedJobsCount,
    ] = await Promise.all([
      prisma.connection.count({
        where: {
          status: "accepted",
          OR: [
            { requesterId: session.userId },
            { recipientId: session.userId },
          ],
        },
      }),
      prisma.connection.count({
        where: { recipientId: session.userId, status: "pending" },
      }),
      prisma.message.count({
        where: { recipientId: session.userId, read: false },
      }),
      prisma.mentorshipRequest.count({
        where: {
          OR: [{ menteeId: session.userId }, { mentorId: session.userId }],
        },
      }),
      prisma.jobApplication.findMany({
        where: { applicantId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          job: {
            select: { id: true, title: true, company: true, jobType: true },
          },
        },
      }),
      prisma.eventRegistration.findMany({
        where: { userId: session.userId, status: "registered" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          event: {
            select: {
              id: true,
              title: true,
              date: true,
              location: true,
              eventType: true,
            },
          },
        },
      }),
      prisma.groupMember.findMany({
        where: { userId: session.userId },
        include: {
          group: { select: { id: true, name: true, slug: true, category: true } },
        },
      }),
      prisma.post.count({ where: { authorId: session.userId } }),
      prisma.notification.findMany({
        where: { userId: session.userId },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.job.count({ where: { postedById: session.userId } }),
    ]);

    return NextResponse.json({
      stats: {
        connectionsCount,
        pendingRequestsCount,
        unreadMessagesCount,
        mentorshipCount,
        myPostsCount,
        postedJobsCount,
        groupsCount: myGroupLinks.length,
        rsvpsCount: myEvents.length,
      },
      myApplications: myApplications.map((a) => ({
        ...a,
        _id: a.id,
        jobId: a.job ? { ...a.job, _id: a.job.id } : null,
      })),
      myEvents: myEvents.map((e) => ({
        ...e,
        _id: e.id,
        eventId: e.event ? { ...e.event, _id: e.event.id } : null,
      })),
      myGroups: myGroupLinks.map((m) => ({
        ...m.group,
        _id: m.group.id,
      })),
      recentNotifications: recentNotifications.map((n) => ({
        ...n,
        _id: n.id,
      })),
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load dashboard data.");
  }
}
