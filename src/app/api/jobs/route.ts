import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { dbErrorResponse, parseStringList } from "@/lib/helpers";
import { getReferenceStatsPayload } from "@/lib/reference-fallback";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const jobType = (searchParams.get("jobType") || "").trim();
  const locationType = (searchParams.get("locationType") || "").trim();
  const referralOnly = searchParams.get("referralOnly") === "true";

  const buildRefJobs = () => {
    const jobs = getReferenceStatsPayload().trendingReferrals.filter((j) => {
      if (jobType && j.jobType !== jobType) return false;
      if (locationType && j.locationType !== locationType) return false;
      if (referralOnly && !j.referralAvailable) return false;
      if (q) {
        const lower = q.toLowerCase();
        const match =
          j.title.toLowerCase().includes(lower) ||
          j.company.toLowerCase().includes(lower) ||
          j.location.toLowerCase().includes(lower) ||
          j.skills.some((s) => s.toLowerCase().includes(lower));
        if (!match) return false;
      }
      return true;
    });
    return NextResponse.json({ jobs, isReferencePreview: true });
  };

  try {

    const where: Prisma.JobWhereInput = { isActive: true };
    if (jobType) where.jobType = jobType;
    if (locationType) where.locationType = locationType;
    if (referralOnly) where.referralAvailable = true;
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { company: { contains: q } },
        { location: { contains: q } },
        { skills: { contains: q } },
      ];
    }

    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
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
        _count: { select: { applications: true } },
      },
    });

    if (jobs.length === 0) {
      const anyJobs = await prisma.job.count();
      if (anyJobs === 0) return buildRefJobs();
    }

    return NextResponse.json({
      jobs: jobs.map((j) => ({
        ...j,
        _id: j.id,
        skills: parseStringList(j.skills),
        postedBy: j.postedBy ? { ...j.postedBy, _id: j.postedBy.id } : null,
        applicationsCount: j._count.applications,
      })),
    });
  } catch {
    return buildRefJobs();
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.role === "alumni" && session.status !== "approved") {
      return NextResponse.json(
        {
          error:
            "Your alumni account is pending admin verification before posting referrals.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      company,
      location,
      locationType,
      jobType,
      salaryRange,
      skills,
      description,
      applyUrl,
      referralAvailable,
      deadline,
    } = body;

    if (!title || !company || !location || !description) {
      return NextResponse.json(
        { error: "Title, company, location, and description are required." },
        { status: 400 }
      );
    }

    const parsedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === "string"
        ? skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    const job = await prisma.job.create({
      data: {
        postedById: session.userId,
        title: String(title).trim(),
        company: String(company).trim(),
        location: String(location).trim(),
        locationType: locationType || "Hybrid",
        jobType: jobType || "Full-Time",
        salaryRange: String(salaryRange || "Competitive").trim(),
        skills: JSON.stringify(parsedSkills),
        description: String(description).trim(),
        applyUrl: String(applyUrl || "").trim(),
        referralAvailable: referralAvailable !== false,
        deadline: deadline
          ? new Date(deadline)
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return NextResponse.json(
      { job: { ...job, _id: job.id } },
      { status: 201 }
    );
  } catch (err) {
    return dbErrorResponse(err, "Failed to post job.");
  }
}
