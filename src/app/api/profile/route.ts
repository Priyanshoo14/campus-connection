import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { ACADEMIC_PROGRAMS } from "@/lib/constants";
import { dbErrorResponse, serializeProfile, serializeUser } from "@/lib/helpers";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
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
        profile: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: serializeUser(user),
      profile: user.profile ? serializeProfile(user.profile) : null,
    });
  } catch (err) {
    return dbErrorResponse(err, "Failed to load profile.");
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      avatar,
      program,
      batch,
      headline,
      company,
      jobTitle,
      city,
      bio,
      skills,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      isMentor,
      mentorTopics,
      mentorAvailability,
      mentorBio,
      experienceYears,
    } = body;

    if (program && !ACADEMIC_PROGRAMS.includes(program)) {
      return NextResponse.json(
        { error: "Invalid academic program selected." },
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

    const parsedTopics = Array.isArray(mentorTopics)
      ? mentorTopics.map((t) => String(t).trim()).filter(Boolean)
      : typeof mentorTopics === "string"
        ? mentorTopics
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

    const profilePayload = {
      headline: String(headline || "").trim(),
      company: String(company || "").trim(),
      jobTitle: String(jobTitle || "").trim(),
      city: String(city || "").trim(),
      bio: String(bio || "").trim(),
      skills: JSON.stringify(parsedSkills),
      linkedinUrl: String(linkedinUrl || "").trim(),
      githubUrl: String(githubUrl || "").trim(),
      portfolioUrl: String(portfolioUrl || "").trim(),
      isMentor: Boolean(isMentor),
      mentorTopics: JSON.stringify(parsedTopics),
      mentorAvailability: String(mentorAvailability || "").trim(),
      mentorBio: String(mentorBio || "").trim(),
      experienceYears: Number(experienceYears) || 0,
    };

    const updatedUser = await prisma.user.update({
      where: { id: session.userId },
      data: {
        profileCompleted: true,
        ...(name && String(name).trim() ? { name: String(name).trim() } : {}),
        ...(typeof avatar === "string" ? { avatar: avatar.trim() } : {}),
        ...(typeof program === "string" ? { program } : {}),
        ...(typeof batch === "string" ? { batch: batch.trim() } : {}),
        profile: {
          upsert: {
            create: profilePayload,
            update: profilePayload,
          },
        },
      },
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
        profile: true,
      },
    });

    return NextResponse.json({
      user: serializeUser(updatedUser),
      profile: updatedUser.profile
        ? serializeProfile(updatedUser.profile)
        : null,
    });
  } catch (err) {
    return dbErrorResponse(err, "Unable to update profile.");
  }
}
