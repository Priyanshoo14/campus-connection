import {
  REFERENCE_ALUMNI,
  REFERENCE_EVENTS,
  REFERENCE_GROUPS,
  REFERENCE_JOBS,
  REFERENCE_POSTS,
} from "./reference-data";

export function getReferenceDirectoryUsers() {
  return REFERENCE_ALUMNI.map((a) => ({
    _id: a.refId,
    id: a.refId,
    name: a.name,
    email: a.email,
    role: a.role,
    status: "approved" as const,
    avatar: "",
    program: a.program,
    batch: a.batch,
    profileCompleted: true,
    profile: {
      _id: `${a.refId}-profile`,
      userId: a.refId,
      headline: a.headline,
      company: a.company,
      jobTitle: a.jobTitle,
      city: a.city,
      bio: a.bio,
      skills: a.skills,
      linkedinUrl: a.linkedinUrl,
      githubUrl: a.githubUrl,
      portfolioUrl: a.portfolioUrl || "",
      isMentor: a.isMentor,
      mentorTopics: a.mentorTopics,
      mentorAvailability: a.mentorAvailability,
      mentorBio: a.mentorBio,
      experienceYears: a.experienceYears,
    },
    connectionStatus: { state: "none" as const },
  }));
}

export function getReferenceStatsPayload() {
  const alumni = getReferenceDirectoryUsers();
  const companies = Array.from(new Set(alumni.map((a) => a.profile.company)));

  return {
    isReferencePreview: true,
    metrics: {
      alumniConnected: alumni.length,
      partnerCompanies: companies.length,
      upcomingEvents: REFERENCE_EVENTS.length,
      activeReferrals: REFERENCE_JOBS.length,
    },
    spotlight: alumni.slice(0, 4).map((a) => ({
      _id: a.id,
      id: a.id,
      name: a.name,
      avatar: "",
      program: a.program,
      batch: a.batch,
      role: a.role,
      headline: a.profile.headline,
      company: a.profile.company,
      jobTitle: a.profile.jobTitle,
      city: a.profile.city,
      isMentor: a.profile.isMentor,
      connectionStatus: { state: "none" as const },
    })),
    upcomingEvents: REFERENCE_EVENTS.map((e) => ({
      _id: e.refId,
      id: e.refId,
      title: e.title,
      description: e.description,
      eventType: e.eventType,
      category: e.category,
      date: new Date(Date.now() + e.daysAhead * 86400000).toISOString(),
      location: e.location,
      capacity: e.capacity,
      attendeesCount: e.attendeesCount,
      isRegistered: false,
    })),
    trendingReferrals: REFERENCE_JOBS.map((j) => ({
      _id: j.refId,
      id: j.refId,
      title: j.title,
      company: j.company,
      location: j.location,
      locationType: j.locationType,
      jobType: j.jobType,
      salaryRange: j.salaryRange,
      skills: j.skills,
      description: j.description,
      referralAvailable: j.referralAvailable,
      deadline: new Date(Date.now() + j.daysLeft * 86400000).toISOString(),
      applicationsCount: 4,
      postedBy: {
        _id: j.posterRefId,
        name: j.posterName,
        role: "alumni",
      },
    })),
    chapters: REFERENCE_GROUPS.map((g) => ({
      _id: g.refId,
      id: g.refId,
      name: g.name,
      slug: g.slug,
      description: g.description,
      category: g.category,
      program: g.program,
      city: g.city,
      membersCount: g.membersCount,
      isMember: false,
    })),
  };
}

export function getReferencePostsPayload(tab: string) {
  let posts = REFERENCE_POSTS.map((p) => ({
    _id: p.refId,
    id: p.refId,
    content: p.content,
    imageUrl: "",
    category: p.category,
    groupId: null,
    likesCount: p.likesCount,
    isLiked: false,
    commentsCount: p.commentsCount,
    isPinned: p.isPinned,
    createdAt: new Date(Date.now() - p.hoursAgo * 3600000).toISOString(),
    author: {
      _id: p.authorRefId,
      name: p.authorName,
      avatar: "",
      role: p.authorRole,
      program: p.authorProgram,
      batch: p.authorBatch,
      profile: {
        headline: p.authorHeadline,
      },
    },
    connectionStatus: { state: "none" as const },
  }));

  if (tab === "mentors_corner") {
    posts = posts.filter((p) => p.category === "mentors_corner");
  } else if (tab === "milestone") {
    posts = posts.filter((p) => p.category === "milestone");
  } else if (tab === "hiring_referral") {
    posts = posts.filter((p) => p.category === "hiring_referral");
  } else if (tab === "trending") {
    posts = [...posts].sort(
      (a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount)
    );
  }
  return posts;
}
