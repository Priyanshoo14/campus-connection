import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, isNonEmptyId } from "@/lib/helpers";

export async function POST(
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

    const { resumeUrl, coverNote } = await req.json();
    if (!resumeUrl || !coverNote) {
      return NextResponse.json(
        { error: "Resume URL and cover note are required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({ where: { id } });
    if (!job || !job.isActive) {
      return NextResponse.json(
        { error: "Job opportunity is no longer active." },
        { status: 404 }
      );
    }

    const existing = await prisma.jobApplication.findUnique({
      where: {
        jobId_applicantId: { jobId: job.id, applicantId: session.userId },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "You have already applied to this position." },
        { status: 409 }
      );
    }

    const app = await prisma.jobApplication.create({
      data: {
        jobId: job.id,
        applicantId: session.userId,
        resumeUrl: String(resumeUrl).trim(),
        coverNote: String(coverNote).trim(),
      },
    });

    if (job.postedById !== session.userId) {
      await prisma.notification.create({
        data: {
          userId: job.postedById,
          actorId: session.userId,
          type: "job_application",
          title: `New application for ${job.title}`,
          message: `${session.name} applied for ${job.title} at ${job.company}.`,
          link: `/jobs/${job.id}`,
        },
      });
    }

    return NextResponse.json(
      { application: { ...app, _id: app.id } },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to submit application.");
  }
}
