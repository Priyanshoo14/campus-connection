import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import {
  dbErrorResponse,
  getUsersWithProfiles,
  isNonEmptyId,
  parseStringList,
} from "@/lib/helpers";
import { getReferenceStatsPayload } from "@/lib/reference-fallback";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isNonEmptyId(id)) {
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
    }

    if (id.startsWith("ref-")) {
      const refJob = getReferenceStatsPayload().trendingReferrals.find(
        (j) => j.id === id
      );
      if (!refJob) {
        return NextResponse.json({ error: "Job not found" }, { status: 404 });
      }
      return NextResponse.json({
        job: { ...refJob, isActive: true },
        myApplication: null,
        applications: [],
        isReferencePreview: true,
      });
    }

    const session = await getSessionFromRequest(req);
    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        postedBy: {
          select: {
            id: true,
            name: true,
            avatar: true,
            role: true,
            program: true,
            batch: true,
            email: true,
          },
        },
        _count: { select: { applications: true } },
      },
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const isOwnerOrAdmin =
      session && (session.userId === job.postedById || session.role === "admin");

    const [myApplication, allApplications] = await Promise.all([
      session
        ? prisma.jobApplication.findUnique({
            where: {
              jobId_applicantId: { jobId: job.id, applicantId: session.userId },
            },
          })
        : Promise.resolve(null),
      isOwnerOrAdmin
        ? prisma.jobApplication.findMany({
            where: { jobId: job.id },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
    ]);

    const applicantIds = allApplications.map((a) => a.applicantId);
    const applicantsMap = await getUsersWithProfiles(applicantIds);

    return NextResponse.json({
      job: {
        ...job,
        _id: job.id,
        skills: parseStringList(job.skills),
        postedBy: job.postedBy ? { ...job.postedBy, _id: job.postedBy.id } : null,
        applicationsCount: job._count.applications,
      },
      myApplication: myApplication
        ? { ...myApplication, _id: myApplication.id }
        : null,
      applications: isOwnerOrAdmin
        ? allApplications.map((a) => ({
            ...a,
            _id: a.id,
            applicant: applicantsMap.get(a.applicantId) || null,
          }))
        : [],
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load job details.");
  }
}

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
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
    }

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.postedById !== session.userId && session.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { isActive, applicationId, applicationStatus } = await req.json();
    if (typeof isActive === "boolean") {
      await prisma.job.update({
        where: { id: job.id },
        data: { isActive },
      });
    }

    if (
      applicationId &&
      isNonEmptyId(applicationId) &&
      ["submitted", "shortlisted", "referred", "rejected"].includes(
        applicationStatus
      )
    ) {
      await prisma.jobApplication.updateMany({
        where: { id: applicationId, jobId: job.id },
        data: { status: applicationStatus },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err, "Failed to update job.");
  }
}

export async function DELETE(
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
      return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
    }

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.postedById !== session.userId && session.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.job.delete({ where: { id: job.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return dbErrorResponse(err, "Failed to delete job.");
  }
}
