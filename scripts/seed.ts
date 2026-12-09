import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { ACADEMIC_PROGRAMS, INSTITUTE_INFO } from "../src/lib/constants";
import { REFERENCE_ALUMNI } from "../src/lib/reference-data";

function loadEnv() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf8");
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const idx = trimmed.indexOf("=");
        if (idx === -1) continue;
        const key = trimmed.slice(0, idx).trim();
        const val = trimmed
          .slice(idx + 1)
          .trim()
          .replace(/^["']|["']$/g, "");
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnv();
const prisma = new PrismaClient();

async function seed() {
  console.log("Connecting to SQLite database and clearing existing data...");

  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.postComment.deleteMany(),
    prisma.postLike.deleteMany(),
    prisma.post.deleteMany(),
    prisma.groupMember.deleteMany(),
    prisma.group.deleteMany(),
    prisma.eventRegistration.deleteMany(),
    prisma.event.deleteMany(),
    prisma.jobApplication.deleteMany(),
    prisma.job.deleteMany(),
    prisma.mentorshipRequest.deleteMany(),
    prisma.message.deleteMany(),
    prisma.connection.deleteMany(),
    prisma.profile.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const adminPass = await bcrypt.hash("priyanshoo@123", 12);
  const demoPass = await bcrypt.hash("Demo@1234", 12);

  // 1. Admin User (hidden from public directory, used for /admin verification)
  const admin = await prisma.user.create({
    data: {
      name: "SSBES ITM Alumni Cell",
      email: "priyanshoo@gmail.com",
      passwordHash: adminPass,
      role: "admin",
      status: "approved",
      program: ACADEMIC_PROGRAMS[3],
      batch: "2024",
      profileCompleted: true,
      profile: {
        create: {
          headline: `Alumni Relations & Placement Office | ${INSTITUTE_INFO.shortName} Nanded`,
          company: INSTITUTE_INFO.shortName,
          jobTitle: "Alumni Relations Coordinator",
          city: "Nanded",
          bio: `Official administrative account for managing alumni verifications, campus reunions, and student-alumni mentorship at ${INSTITUTE_INFO.shortName}, Nanded.`,
          skills: JSON.stringify([
            "Alumni Relations",
            "Campus Placements",
            "Mentorship",
          ]),
          isMentor: false,
          experienceYears: 5,
        },
      },
    },
  });

  // 2. Faculty Account
  const faculty = await prisma.user.create({
    data: {
      name: "Dr. S. R. Chitale",
      email: "dr.chitale@ssbesitm.org",
      passwordHash: demoPass,
      role: "faculty",
      status: "approved",
      program: ACADEMIC_PROGRAMS[3],
      batch: "2004",
      profileCompleted: true,
      profile: {
        create: {
          headline: "Professor & Academic Coordinator | SSBES ITM Nanded",
          company: INSTITUTE_INFO.shortName,
          jobTitle: "Senior Faculty & Research Guide",
          city: "Nanded",
          bio: `Guiding BCA, MCA, and Computer Science students at ${INSTITUTE_INFO.shortName} (VIP Road, Nanded) since 2004.`,
          skills: JSON.stringify(["Algorithms", "Database Systems", "Research Methodology", "Java"]),
          isMentor: true,
          mentorTopics: JSON.stringify(["Higher Studies & Abroad", "Data Science & AI"]),
          mentorAvailability: "Wednesdays & Fridays 3 PM – 5 PM IST",
          mentorBio:
            "Mentoring students on research papers, MCA capstone projects, and higher education.",
          experienceYears: 20,
        },
      },
    },
  });

  // 3. Verified Reference Alumni (12 realistic SSBES ITM alumni)
  const alumniMap = new Map<string, { id: string; name: string }>();
  for (const a of REFERENCE_ALUMNI) {
    const u = await prisma.user.create({
      data: {
        name: a.name,
        email: a.email,
        passwordHash: demoPass,
        role: "alumni",
        status: "approved",
        program: a.program,
        batch: a.batch,
        profileCompleted: true,
        profile: {
          create: {
            headline: a.headline,
            company: a.company,
            jobTitle: a.jobTitle,
            city: a.city,
            bio: a.bio,
            skills: JSON.stringify(a.skills),
            linkedinUrl: a.linkedinUrl,
            githubUrl: a.githubUrl,
            isMentor: a.isMentor,
            mentorTopics: JSON.stringify(a.mentorTopics),
            mentorAvailability: a.mentorAvailability,
            mentorBio: a.mentorBio,
            experienceYears: a.experienceYears,
          },
        },
      },
    });
    alumniMap.set(a.refId, u);
  }

  const rohan = alumniMap.get("ref-rohan-deshpande")!;
  const sneha = alumniMap.get("ref-sneha-kulkarni")!;
  const aditya = alumniMap.get("ref-aditya-joshi")!;
  const pooja = alumniMap.get("ref-pooja-patwardhan")!;
  const siddharth = alumniMap.get("ref-siddharth-chavan")!;

  // 4. Pending Alumni for Verification Queue
  const pendingSeed = [
    {
      name: "Vikram Shinde",
      email: "vikram.shinde@gmail.com",
      program: ACADEMIC_PROGRAMS[1],
      batch: "2021",
      company: "Infosys",
      jobTitle: "Systems Engineer",
      city: "Pune",
    },
    {
      name: "Neha Suryawanshi",
      email: "neha.suryawanshi@gmail.com",
      program: ACADEMIC_PROGRAMS[2],
      batch: "2022",
      company: "Deloitte",
      jobTitle: "Business Analyst",
      city: "Mumbai",
    },
  ];

  for (const p of pendingSeed) {
    await prisma.user.create({
      data: {
        name: p.name,
        email: p.email,
        passwordHash: demoPass,
        role: "alumni",
        status: "pending",
        program: p.program,
        batch: p.batch,
        profileCompleted: true,
        profile: {
          create: {
            headline: `${p.jobTitle} at ${p.company}`,
            company: p.company,
            jobTitle: p.jobTitle,
            city: p.city,
            bio: `SSBES ITM ${p.batch} graduate awaiting directory verification.`,
            skills: JSON.stringify(["Communication", "Problem Solving"]),
            experienceYears: 3,
          },
        },
      },
    });
  }

  // 5. Current Students
  const studentSeed = [
    {
      name: "Atharva Deshmukh",
      email: "atharva.student@ssbesitm.org",
      program: ACADEMIC_PROGRAMS[0],
      batch: "2026",
      headline: "Final Year BCA Student | React & Next.js Developer",
      city: "Nanded",
      skills: ["React", "Next.js", "TypeScript", "SQLite"],
    },
    {
      name: "Sakshi Jadhav",
      email: "sakshi.student@ssbesitm.org",
      program: ACADEMIC_PROGRAMS[3],
      batch: "2026",
      headline: "MCA Scholar | Aspiring Backend & Cloud Engineer",
      city: "Nanded",
      skills: ["Java", "Spring Boot", "SQL", "Docker"],
    },
    {
      name: "Omkar Kadam",
      email: "omkar.student@ssbesitm.org",
      program: ACADEMIC_PROGRAMS[4],
      batch: "2026",
      headline: "MBA Finance & Analytics Student at SSBES ITM",
      city: "Nanded",
      skills: ["Excel", "Power BI", "Financial Modeling", "Marketing"],
    },
  ];

  const studentUsers = [];
  for (const s of studentSeed) {
    const u = await prisma.user.create({
      data: {
        name: s.name,
        email: s.email,
        passwordHash: demoPass,
        role: "student",
        status: "approved",
        program: s.program,
        batch: s.batch,
        profileCompleted: true,
        profile: {
          create: {
            headline: s.headline,
            company: INSTITUTE_INFO.shortName,
            jobTitle: "Student",
            city: s.city,
            bio: `Pursuing ${s.program} at ${INSTITUTE_INFO.shortName}, Nanded.`,
            skills: JSON.stringify(s.skills),
            experienceYears: 0,
          },
        },
      },
    });
    studentUsers.push(u);
  }

  const [atharva, sakshi, omkar] = studentUsers;

  // 6. Connections
  await prisma.connection.createMany({
    data: [
      { requesterId: atharva.id, recipientId: rohan.id, status: "accepted" },
      { requesterId: atharva.id, recipientId: sneha.id, status: "accepted" },
      { requesterId: sakshi.id, recipientId: pooja.id, status: "accepted" },
      { requesterId: omkar.id, recipientId: aditya.id, status: "accepted" },
      { requesterId: admin.id, recipientId: rohan.id, status: "accepted" },
      {
        requesterId: sneha.id,
        recipientId: admin.id,
        status: "pending",
        message: "Great job building AlumniConnect for SSBES ITM!",
      },
    ],
  });

  // 7. Direct Messages
  await prisma.message.createMany({
    data: [
      {
        senderId: atharva.id,
        recipientId: rohan.id,
        content:
          "Hello Rohan sir! I am a final-year BCA student at SSBES ITM. Would love your advice on preparing for SDE interviews.",
        read: true,
      },
      {
        senderId: rohan.id,
        recipientId: atharva.id,
        content:
          "Hi Atharva! Glad to connect. Focus on strong DSA fundamentals and build 2 full-stack projects you can explain deeply.",
        read: false,
      },
      {
        senderId: sakshi.id,
        recipientId: pooja.id,
        content:
          "Hi Pooja ma'am! Saw your Razorpay referral post on AlumniConnect — I've applied with my resume.",
        read: true,
      },
    ],
  });

  // 8. Mentorship Requests
  await prisma.mentorshipRequest.createMany({
    data: [
      {
        menteeId: atharva.id,
        mentorId: rohan.id,
        topic: "Campus Placements & DSA",
        message:
          "Looking for a 30-min mock DSA interview and resume feedback before campus placements.",
        preferredDate: "Saturday 11:30 AM IST",
        status: "accepted",
        meetingLink: "https://meet.google.com/itm-ssbes-demo",
        scheduledAt: "Saturday, 11:30 AM IST",
        mentorNotes: "Please keep your GitHub projects open during the call.",
      },
      {
        menteeId: sakshi.id,
        mentorId: sneha.id,
        topic: "Full-Stack & Cloud",
        message:
          "Need guidance on cloud certifications and backend architecture.",
        preferredDate: "Sunday 5:30 PM IST",
        status: "pending",
      },
    ],
  });

  // 9. Jobs & Referrals
  await prisma.job.create({
    data: {
      postedById: rohan.id,
      title: "Software Engineer — Cloud Infrastructure",
      company: "Google",
      location: "Bengaluru",
      locationType: "Hybrid",
      jobType: "Full-Time",
      salaryRange: "₹24–34 LPA",
      skills: JSON.stringify(["Go", "Distributed Systems", "Kubernetes", "DSA"]),
      description:
        "Join our Cloud Core team in Bengaluru. Strong CS fundamentals and production coding skills required. Happy to refer SSBES ITM MCA/M.Sc. CS alumni & 2025/2026 top performers.",
      applyUrl: "https://careers.google.com",
      referralAvailable: true,
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
    },
  });

  const jobRazorpay = await prisma.job.create({
    data: {
      postedById: pooja.id,
      title: "Backend Engineering Intern (6 Months)",
      company: "Razorpay",
      location: "Bengaluru",
      locationType: "Hybrid",
      jobType: "Internship",
      salaryRange: "₹45,000 / month",
      skills: JSON.stringify(["Node.js", "TypeScript", "SQL", "REST APIs"]),
      description:
        "Open to final-year BCA, B.Sc. CS, and MCA students from SSBES ITM Nanded with strong full-stack/backend projects and PPO conversion opportunity.",
      referralAvailable: true,
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.job.createMany({
    data: [
      {
        postedById: sneha.id,
        title: "Software Development Engineer I",
        company: "Microsoft",
        location: "Hyderabad",
        locationType: "Hybrid",
        jobType: "Full-Time",
        salaryRange: "₹18–26 LPA",
        skills: JSON.stringify(["C#", "TypeScript", "React", "Azure"]),
        description:
          "Build developer productivity experiences at Microsoft IDC Hyderabad. Alumni referral available for shortlisted SSBES ITM candidates.",
        referralAvailable: true,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      {
        postedById: aditya.id,
        title: "Management Trainee — EV Product Strategy",
        company: "Tata Motors",
        location: "Pune",
        locationType: "Onsite",
        jobType: "Full-Time",
        salaryRange: "₹10–13 LPA",
        skills: JSON.stringify(["Product Strategy", "Excel", "Market Research", "Operations"]),
        description:
          "Exciting opportunity for SSBES ITM MBA & BBA graduates to work on next-gen EV product rollouts in Pune.",
        referralAvailable: true,
        deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.jobApplication.create({
    data: {
      jobId: jobRazorpay.id,
      applicantId: sakshi.id,
      resumeUrl: "https://example.com/sakshi-jadhav-resume.pdf",
      coverNote:
        "MCA final-year student at SSBES ITM with Node.js & PostgreSQL project experience.",
      status: "shortlisted",
    },
  });

  // 10. Campus Events
  const event1 = await prisma.event.create({
    data: {
      organizerId: faculty.id,
      title: "SSBES ITM Grand Alumni Homecoming & Silver Jubilee Meet",
      description: `Join alumni, faculty, and students back on our ${INSTITUTE_INFO.campusArea} campus at ${INSTITUTE_INFO.address} for keynote talks, networking lunch, and campus tour.`,
      eventType: "In-Person",
      category: "Reunion",
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      location: "SSBES ITM Auditorium, VIP Road, Nanded",
      capacity: 250,
      isPublic: true,
    },
  });

  const event2 = await prisma.event.create({
    data: {
      organizerId: rohan.id,
      title: "Cracking Product-Based Tech Interviews: Live Alumni AMA",
      description:
        "Interactive virtual workshop with SSBES ITM alumni from Google, Microsoft, and Razorpay covering DSA, system design, and resume crafting.",
      eventType: "Virtual",
      category: "Tech Talk",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      location: "Google Meet (Online)",
      meetingLink: "https://meet.google.com/ssbes-itm-tech-ama",
      capacity: 300,
      isPublic: true,
    },
  });

  await prisma.event.create({
    data: {
      organizerId: aditya.id,
      title: "Pune Chapter Networking Dinner & Career Conclave",
      description:
        "Informal evening meetup for SSBES ITM alumni working in Pune across IT, Management, and FinTech.",
      eventType: "Hybrid",
      category: "Campus Meet",
      date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      location: "Hinjewadi Phase 1, Pune + Livestream",
      capacity: 80,
      isPublic: true,
    },
  });

  await prisma.eventRegistration.createMany({
    data: [
      { eventId: event1.id, userId: admin.id, status: "registered" },
      { eventId: event1.id, userId: atharva.id, status: "registered" },
      { eventId: event2.id, userId: atharva.id, status: "registered" },
      { eventId: event2.id, userId: sakshi.id, status: "registered" },
    ],
  });

  // 11. Community Groups
  await prisma.group.create({
    data: {
      name: "SSBES ITM MCA & M.Sc. CS Circle",
      slug: "ssbes-itm-mca-msc-cs",
      description:
        "Official department circle for MCA & M.Sc. Computer Science alumni and scholars.",
      category: "Department",
      program: ACADEMIC_PROGRAMS[3],
      createdById: faculty.id,
      members: {
        create: [
          { userId: admin.id },
          { userId: faculty.id },
          { userId: rohan.id },
          { userId: pooja.id },
          { userId: sakshi.id },
        ],
      },
    },
  });

  const groupTech = await prisma.group.create({
    data: {
      name: "Bengaluru & Pune Tech Chapter",
      slug: "bengaluru-pune-tech-chapter",
      description:
        "Regional chapter for SSBES ITM alumni working in Bengaluru and Pune tech hubs.",
      category: "City",
      city: "Bengaluru / Pune",
      createdById: rohan.id,
      members: {
        create: [
          { userId: rohan.id },
          { userId: sneha.id },
          { userId: aditya.id },
          { userId: pooja.id },
          { userId: admin.id },
        ],
      },
    },
  });

  await prisma.group.create({
    data: {
      name: "BBA & MBA Management Leaders",
      slug: "bba-mba-management-leaders",
      description:
        "Connecting management graduates, entrepreneurs, and corporate leaders from SSBES ITM.",
      category: "Department",
      program: ACADEMIC_PROGRAMS[4],
      createdById: aditya.id,
      members: {
        create: [
          { userId: aditya.id },
          { userId: omkar.id },
          { userId: admin.id },
        ],
      },
    },
  });

  await prisma.group.create({
    data: {
      name: "Class of 2026 Placement Prep",
      slug: "class-of-2026-placement-prep",
      description:
        "Peer prep group for coding rounds, aptitude, and alumni mock interviews.",
      category: "Batch",
      batch: "2026",
      createdById: atharva.id,
      members: {
        create: [
          { userId: atharva.id },
          { userId: sakshi.id },
          { userId: omkar.id },
          { userId: rohan.id },
        ],
      },
    },
  });

  // 12. Community Feed Posts
  await prisma.post.create({
    data: {
      authorId: faculty.id,
      content:
        "Warm welcome to all SSBES ITM batches from 1997 onwards! Looking forward to connecting our alumni, students, and faculty for upcoming Silver Jubilee Homecoming talks and placement mentorship.",
      category: "update",
      commentsCount: 1,
      isPinned: true,
      likes: {
        create: [
          { userId: rohan.id },
          { userId: sneha.id },
          { userId: atharva.id },
        ],
      },
      comments: {
        create: [
          {
            authorId: rohan.id,
            content:
              "Looking forward to visiting the VIP Road campus soon, Sir!",
          },
        ],
      },
    },
  });

  await prisma.post.create({
    data: {
      authorId: rohan.id,
      content:
        "Just opened 3 mentorship slots for this Saturday on 'Campus Placements & DSA'! Any final-year BCA, B.Sc. CS, or MCA student from SSBES ITM looking for mock interviews can request a 1:1 session in the Mentorship Portal.",
      category: "mentors_corner",
      commentsCount: 1,
      likes: {
        create: [
          { userId: atharva.id },
          { userId: sakshi.id },
          { userId: admin.id },
        ],
      },
      comments: {
        create: [
          {
            authorId: atharva.id,
            content: "Thank you Rohan sir! Just sent a mentorship request.",
          },
        ],
      },
    },
  });

  await prisma.post.create({
    data: {
      authorId: pooja.id,
      content:
        "We're hiring Backend Engineering Interns (6 months, ₹45k/month stipend + PPO) at Razorpay Bengaluru! I've posted the opportunity on the Jobs board with direct alumni referrals for SSBES ITM students.",
      category: "hiring_referral",
      commentsCount: 1,
      likes: {
        create: [
          { userId: sakshi.id },
          { userId: atharva.id },
          { userId: sneha.id },
          { userId: admin.id },
        ],
      },
      comments: {
        create: [
          {
            authorId: sakshi.id,
            content: "Applied! Thank you so much for supporting SSBES ITM students.",
          },
        ],
      },
    },
  });

  await prisma.post.create({
    data: {
      authorId: siddharth.id,
      content:
        "Advice to current SSBES ITM students: build 2 end-to-end projects you genuinely understand (auth, SQL schema, API edge cases, deployment). Depth beats 10 copied tutorial repos in every interview.",
      category: "update",
      likes: {
        create: [{ userId: atharva.id }, { userId: sakshi.id }],
      },
    },
  });

  await prisma.post.create({
    data: {
      authorId: aditya.id,
      content:
        "Thrilled to share that our EV connected-mobility product team at Tata Motors Pune crossed 100k active connected vehicles this quarter! Grateful to the strong management foundation from SSBES ITM MBA Batch 2017.",
      category: "milestone",
      likes: {
        create: [
          { userId: faculty.id },
          { userId: omkar.id },
          { userId: rohan.id },
        ],
      },
    },
  });

  await prisma.post.create({
    data: {
      authorId: sneha.id,
      content:
        "Great discussion in our Bengaluru & Pune Tech Chapter! Looking forward to seeing everyone at next week's Alumni AMA.",
      category: "update",
      groupId: groupTech.id,
      likes: {
        create: [{ userId: rohan.id }, { userId: pooja.id }],
      },
    },
  });

  // 13. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: admin.id,
        actorId: sneha.id,
        type: "connection_request",
        title: "New connection request",
        message: "Sneha Kulkarni wants to connect with you.",
        link: "/connections",
      },
      {
        userId: atharva.id,
        actorId: rohan.id,
        type: "mentorship_update",
        title: "Mentorship request accepted",
        message:
          "Rohan Deshpande accepted your session and attached a Google Meet link.",
        link: "/mentorship",
      },
    ],
  });

  console.log("SQLite seed completed with 12 reference alumni!");
  console.log("Demo Credentials:");
  console.log("  Admin:   priyanshoo@gmail.com / priyanshoo@123");
  console.log("  Faculty: dr.chitale@ssbesitm.org / Demo@1234");
  console.log("  Alumni:  rohan.deshpande@gmail.com / Demo@1234");
  console.log("  Student: atharva.student@ssbesitm.org / Demo@1234");
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
