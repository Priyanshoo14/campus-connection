import { ACADEMIC_PROGRAMS, INSTITUTE_INFO } from "./constants";

export interface ReferenceAlumniProfile {
  refId: string;
  name: string;
  email: string;
  role: "alumni" | "faculty" | "student";
  program: string;
  batch: string;
  headline: string;
  company: string;
  jobTitle: string;
  city: string;
  bio: string;
  skills: string[];
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl?: string;
  isMentor: boolean;
  mentorTopics: string[];
  mentorAvailability: string;
  mentorBio: string;
  experienceYears: number;
}

export const REFERENCE_ALUMNI: ReferenceAlumniProfile[] = [
  {
    refId: "ref-rohan-deshpande",
    name: "Rohan Deshpande",
    email: "rohan.deshpande@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[3], // MCA
    batch: "2018",
    headline: "Senior Software Engineer at Google | SSBES ITM MCA '18",
    company: "Google",
    jobTitle: "Senior Software Engineer",
    city: "Bengaluru",
    bio: "Started my software engineering journey in the computer labs at SSBES ITM, VIP Road, Nanded. Currently building high-availability distributed cloud infrastructure at Google Bengaluru.",
    skills: ["Go", "Kubernetes", "Distributed Systems", "TypeScript", "DSA"],
    linkedinUrl: "https://linkedin.com/in/rohan-deshpande-itm",
    githubUrl: "https://github.com/rohan-deshpande",
    isMentor: true,
    mentorTopics: [
      "Software Engineering",
      "Campus Placements & DSA",
      "Resume & Mock Interviews",
    ],
    mentorAvailability: "Saturdays 11 AM – 1 PM IST",
    mentorBio:
      "Conducting mock coding interviews and DSA prep sessions for SSBES ITM BCA, B.Sc. CS, and MCA students.",
    experienceYears: 7,
  },
  {
    refId: "ref-sneha-kulkarni",
    name: "Sneha Kulkarni",
    email: "sneha.kulkarni@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[0], // BCA
    batch: "2019",
    headline: "Software Engineer II at Microsoft | SSBES ITM BCA '19",
    company: "Microsoft",
    jobTitle: "Software Engineer II",
    city: "Hyderabad",
    bio: "Proud SSBES ITM BCA graduate working on Azure Developer Tools in Hyderabad. Passionate about cloud-native web apps and helping tier-2/3 city students crack product companies.",
    skills: ["C#", ".NET", "React", "Azure", "System Design"],
    linkedinUrl: "https://linkedin.com/in/sneha-kulkarni-itm",
    githubUrl: "https://github.com/sneha-kulkarni",
    isMentor: true,
    mentorTopics: ["Full-Stack & Cloud", "Resume & Mock Interviews"],
    mentorAvailability: "Sundays 5 PM – 7 PM IST",
    mentorBio:
      "Helping BCA and B.Sc. Computer Science students build strong full-stack portfolios.",
    experienceYears: 6,
  },
  {
    refId: "ref-aditya-joshi",
    name: "Aditya Joshi",
    email: "aditya.joshi@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[4], // MBA
    batch: "2017",
    headline: "Lead Product & Strategy Manager at Tata Motors | MBA '17",
    company: "Tata Motors",
    jobTitle: "Lead Product & Strategy Manager",
    city: "Pune",
    bio: "Leading connected vehicle & EV digital transformation initiatives at Tata Motors Pune. Grateful to the SSBES ITM Management faculty for shaping my analytical foundation.",
    skills: ["Product Management", "Operations", "Supply Chain", "SQL", "Leadership"],
    linkedinUrl: "https://linkedin.com/in/aditya-joshi-itm",
    githubUrl: "",
    isMentor: true,
    mentorTopics: ["Product & Management", "MBA & Entrepreneurship"],
    mentorAvailability: "Saturdays 6 PM – 8 PM IST",
    mentorBio:
      "Guiding BBA & MBA students on product management, analytics, and corporate strategy roles.",
    experienceYears: 8,
  },
  {
    refId: "ref-pooja-patwardhan",
    name: "Pooja Patwardhan",
    email: "pooja.patwardhan@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[5], // M.Sc. Computer Science
    batch: "2020",
    headline: "Senior Backend Engineer at Razorpay | M.Sc. CS '20",
    company: "Razorpay",
    jobTitle: "Senior Backend Engineer",
    city: "Bengaluru",
    bio: "Building fault-tolerant payment APIs at Razorpay. Always happy to review resumes and refer strong SSBES ITM talent for internships and SDE roles.",
    skills: ["Node.js", "Java", "Microservices", "PostgreSQL", "Redis"],
    linkedinUrl: "https://linkedin.com/in/pooja-patwardhan-itm",
    githubUrl: "https://github.com/pooja-patwardhan",
    isMentor: true,
    mentorTopics: ["Software Engineering", "Full-Stack & Cloud"],
    mentorAvailability: "Fridays 7 PM – 9 PM IST",
    mentorBio:
      "Reviewing backend GitHub projects and referring eligible candidates at Razorpay.",
    experienceYears: 5,
  },
  {
    refId: "ref-siddharth-chavan",
    name: "Siddharth Chavan",
    email: "siddharth.chavan@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[3], // MCA
    batch: "2015",
    headline: "Engineering Manager at Flipkart | SSBES ITM MCA '15",
    company: "Flipkart",
    jobTitle: "Engineering Manager",
    city: "Bengaluru",
    bio: "10+ years in e-commerce search & supply-chain platforms. Started at SSBES ITM Nanded in 2012 and now lead a 14-engineer platform team at Flipkart.",
    skills: ["Java", "Kafka", "System Design", "Leadership", "Microservices"],
    linkedinUrl: "https://linkedin.com/in/siddharth-chavan-itm",
    githubUrl: "https://github.com/siddharth-chavan",
    isMentor: true,
    mentorTopics: ["Software Engineering", "Product & Management"],
    mentorAvailability: "Sundays 11 AM – 12:30 PM IST",
    mentorBio:
      "Career roadmaps, engineering leadership advice, and system design prep for seniors.",
    experienceYears: 10,
  },
  {
    refId: "ref-ananya-sharma",
    name: "Ananya Verma",
    email: "ananya.verma@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[1], // B.Sc. Computer Science
    batch: "2021",
    headline: "Data Scientist at Deloitte India | B.Sc. CS '21",
    company: "Deloitte",
    jobTitle: "Data Scientist",
    city: "Mumbai",
    bio: "Passionate about applied ML, NLP, and business intelligence. Completed B.Sc. Computer Science at SSBES ITM Nanded before pursuing analytics.",
    skills: ["Python", "Machine Learning", "SQL", "Power BI", "PyTorch"],
    linkedinUrl: "https://linkedin.com/in/ananya-verma-itm",
    githubUrl: "https://github.com/ananya-verma",
    isMentor: true,
    mentorTopics: ["Data Science & AI", "Higher Studies & Abroad"],
    mentorAvailability: "Saturdays 4 PM – 5:30 PM IST",
    mentorBio:
      "Guiding students on Python, ML project portfolios, and transitioning into Data Science.",
    experienceYears: 4,
  },
  {
    refId: "ref-pratik-nandedkar",
    name: "Pratik Nandedkar",
    email: "pratik.nandedkar@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[0], // BCA
    batch: "2022",
    headline: "Full-Stack Developer at Zoho | SSBES ITM BCA '22",
    company: "Zoho",
    jobTitle: "Member Technical Staff",
    city: "Chennai",
    bio: "Built my first Java & React projects during BCA hackathons at SSBES ITM. Now building SaaS CRM workflows at Zoho.",
    skills: ["React", "TypeScript", "Java", "PostgreSQL", "Tailwind CSS"],
    linkedinUrl: "https://linkedin.com/in/pratik-nandedkar-itm",
    githubUrl: "https://github.com/pratik-nandedkar",
    isMentor: true,
    mentorTopics: ["Full-Stack & Cloud", "Campus Placements & DSA"],
    mentorAvailability: "Wednesdays 8 PM – 9 PM IST",
    mentorBio:
      "Happy to help Nanded students with Zoho off-campus drives and full-stack project reviews.",
    experienceYears: 3,
  },
  {
    refId: "ref-tanvi-gokhale",
    name: "Tanvi Gokhale",
    email: "tanvi.gokhale@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[2], // BBA
    batch: "2020",
    headline: "Senior Product Analyst at Bajaj Finserv | BBA '20",
    company: "Bajaj Finserv",
    jobTitle: "Senior Product Analyst",
    city: "Pune",
    bio: "FinTech product analytics specialist helping scale digital lending journeys at Bajaj Finserv Pune.",
    skills: ["SQL", "Tableau", "FinTech", "Product Analytics", "Excel"],
    linkedinUrl: "https://linkedin.com/in/tanvi-gokhale-itm",
    githubUrl: "",
    isMentor: true,
    mentorTopics: ["MBA & Entrepreneurship", "Product & Management"],
    mentorAvailability: "Saturdays 3 PM – 4 PM IST",
    mentorBio:
      "Advising BBA students on corporate internships, CAT/CET prep, and FinTech analytics.",
    experienceYears: 5,
  },
  {
    refId: "ref-nikhil-bhosale",
    name: "Nikhil Bhosale",
    email: "nikhil.bhosale@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[3], // MCA
    batch: "2016",
    headline: "Principal Cloud Architect at Persistent Systems | MCA '16",
    company: "Persistent Systems",
    jobTitle: "Principal Cloud Architect",
    city: "Pune",
    bio: "Designing enterprise AWS & multi-cloud architectures in Pune. Proud alumnus of SSBES ITM MCA batch 2016.",
    skills: ["AWS", "Terraform", "Docker", "Kubernetes", "DevOps"],
    linkedinUrl: "https://linkedin.com/in/nikhil-bhosale-itm",
    githubUrl: "https://github.com/nikhil-bhosale",
    isMentor: true,
    mentorTopics: ["Full-Stack & Cloud", "Software Engineering"],
    mentorAvailability: "Sundays 10 AM – 11:30 AM IST",
    mentorBio:
      "Mentoring students on AWS certifications, DevOps pipelines, and cloud careers.",
    experienceYears: 9,
  },
  {
    refId: "ref-rutuja-kale",
    name: "Rutuja Kale",
    email: "rutuja.kale@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[5], // M.Sc. CS
    batch: "2023",
    headline: "Software Engineer at TCS Digital | M.Sc. CS '23",
    company: "TCS",
    jobTitle: "System Engineer (TCS Digital)",
    city: "Nagpur",
    bio: "Recent M.Sc. CS graduate from SSBES ITM Nanded working on enterprise Spring Boot microservices in Nagpur.",
    skills: ["Java", "Spring Boot", "Angular", "MySQL", "REST APIs"],
    linkedinUrl: "https://linkedin.com/in/rutuja-kale-itm",
    githubUrl: "https://github.com/rutuja-kale",
    isMentor: false,
    mentorTopics: [],
    mentorAvailability: "",
    mentorBio: "",
    experienceYears: 2,
  },
  {
    refId: "ref-amit-patil",
    name: "Amit Patil",
    email: "amit.patil@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[4], // MBA
    batch: "2014",
    headline: "Associate Director — Operations at Accenture | MBA '14",
    company: "Accenture",
    jobTitle: "Associate Director",
    city: "Mumbai",
    bio: "11+ years in enterprise consulting and digital operations across Mumbai and Bengaluru.",
    skills: ["Consulting", "Digital Transformation", "Strategy", "Agile", "SAP"],
    linkedinUrl: "https://linkedin.com/in/amit-patil-itm",
    githubUrl: "",
    isMentor: true,
    mentorTopics: ["MBA & Entrepreneurship", "Resume & Mock Interviews"],
    mentorAvailability: "Saturdays 7 PM – 8 PM IST",
    mentorBio:
      "Helping MBA graduates prepare for consulting interviews and corporate leadership.",
    experienceYears: 11,
  },
  {
    refId: "ref-meera-deshmukh",
    name: "Meera Deshmukh",
    email: "meera.deshmukh@gmail.com",
    role: "alumni",
    program: ACADEMIC_PROGRAMS[1], // B.Sc. Computer Science
    batch: "2019",
    headline: "Frontend Lead at Freshworks | SSBES ITM B.Sc. CS '19",
    company: "Freshworks",
    jobTitle: "Lead Frontend Engineer",
    city: "Chennai",
    bio: "Crafting accessible, high-performance SaaS UI systems at Freshworks. Love mentoring students on React, CSS architecture, and UI engineering.",
    skills: ["React", "Next.js", "TypeScript", "Design Systems", "Testing"],
    linkedinUrl: "https://linkedin.com/in/meera-deshmukh-itm",
    githubUrl: "https://github.com/meera-deshmukh",
    isMentor: true,
    mentorTopics: ["Full-Stack & Cloud", "Resume & Mock Interviews"],
    mentorAvailability: "Sundays 4 PM – 5:30 PM IST",
    mentorBio:
      "Frontend engineering interviews, React best practices, and portfolio critiques.",
    experienceYears: 6,
  },
];

export const REFERENCE_POSTS = [
  {
    refId: "ref-post-1",
    authorRefId: "ref-rohan-deshpande",
    authorName: "Rohan Deshpande",
    authorRole: "alumni",
    authorProgram: ACADEMIC_PROGRAMS[3],
    authorBatch: "2018",
    authorHeadline: "Senior Software Engineer at Google | SSBES ITM MCA '18",
    content:
      "Just opened 3 mentorship slots for this Saturday on 'Campus Placements & DSA'! Any final-year BCA, B.Sc. CS, or MCA student from SSBES ITM looking for mock coding interviews can request a 1:1 session in the Mentorship Portal.",
    category: "mentors_corner" as const,
    likesCount: 24,
    commentsCount: 4,
    isPinned: true,
    hoursAgo: 3,
  },
  {
    refId: "ref-post-2",
    authorRefId: "ref-pooja-patwardhan",
    authorName: "Pooja Patwardhan",
    authorRole: "alumni",
    authorProgram: ACADEMIC_PROGRAMS[5],
    authorBatch: "2020",
    authorHeadline: "Senior Backend Engineer at Razorpay | M.Sc. CS '20",
    content:
      "We're hiring Backend Engineering Interns (6 months, ₹45,000/month stipend + PPO) at Razorpay Bengaluru! I've listed the role on the Jobs board with direct alumni referrals for SSBES ITM students.",
    category: "hiring_referral" as const,
    likesCount: 31,
    commentsCount: 6,
    isPinned: false,
    hoursAgo: 8,
  },
  {
    refId: "ref-post-3",
    authorRefId: "ref-aditya-joshi",
    authorName: "Aditya Joshi",
    authorRole: "alumni",
    authorProgram: ACADEMIC_PROGRAMS[4],
    authorBatch: "2017",
    authorHeadline: "Lead Product & Strategy Manager at Tata Motors | MBA '17",
    content:
      "Thrilled to share that our EV connected-mobility product team at Tata Motors Pune crossed 100k active connected vehicles this quarter! Grateful to the strong management foundation from SSBES ITM MBA Batch 2017.",
    category: "milestone" as const,
    likesCount: 19,
    commentsCount: 3,
    isPinned: false,
    hoursAgo: 18,
  },
  {
    refId: "ref-post-4",
    authorRefId: "ref-siddharth-chavan",
    authorName: "Siddharth Chavan",
    authorRole: "alumni",
    authorProgram: ACADEMIC_PROGRAMS[3],
    authorBatch: "2015",
    authorHeadline: "Engineering Manager at Flipkart | SSBES ITM MCA '15",
    content:
      "Advice to current SSBES ITM students: don't underestimate building 2 end-to-end projects you genuinely understand (auth, database schema, API edge cases, deployment). That depth beats 10 copied tutorial repos in every interview.",
    category: "update" as const,
    likesCount: 42,
    commentsCount: 7,
    isPinned: false,
    hoursAgo: 36,
  },
];

export const REFERENCE_JOBS = [
  {
    refId: "ref-job-1",
    title: "Software Engineer — Cloud Infrastructure",
    company: "Google",
    location: "Bengaluru",
    locationType: "Hybrid" as const,
    jobType: "Full-Time" as const,
    salaryRange: "₹24–34 LPA",
    skills: ["Go", "Distributed Systems", "Kubernetes", "DSA"],
    description:
      "Join our Cloud Core team in Bengaluru. Strong CS fundamentals and production coding skills required. Happy to refer SSBES ITM MCA/M.Sc. CS alumni & 2025/2026 top performers.",
    referralAvailable: true,
    posterName: "Rohan Deshpande",
    posterRefId: "ref-rohan-deshpande",
    daysLeft: 25,
  },
  {
    refId: "ref-job-2",
    title: "Backend Engineering Intern (6 Months)",
    company: "Razorpay",
    location: "Bengaluru",
    locationType: "Hybrid" as const,
    jobType: "Internship" as const,
    salaryRange: "₹45,000 / month",
    skills: ["Node.js", "TypeScript", "SQL", "REST APIs"],
    description:
      "Open to final-year BCA, B.Sc. CS, and MCA students from SSBES ITM Nanded with strong full-stack/backend projects and PPO conversion opportunity.",
    referralAvailable: true,
    posterName: "Pooja Patwardhan",
    posterRefId: "ref-pooja-patwardhan",
    daysLeft: 20,
  },
  {
    refId: "ref-job-3",
    title: "Software Development Engineer I",
    company: "Microsoft",
    location: "Hyderabad",
    locationType: "Hybrid" as const,
    jobType: "Full-Time" as const,
    salaryRange: "₹18–26 LPA",
    skills: ["C#", "TypeScript", "React", "Azure"],
    description:
      "Build developer productivity experiences at Microsoft IDC Hyderabad. Alumni referral available for shortlisted SSBES ITM candidates.",
    referralAvailable: true,
    posterName: "Sneha Kulkarni",
    posterRefId: "ref-sneha-kulkarni",
    daysLeft: 30,
  },
  {
    refId: "ref-job-4",
    title: "Management Trainee — EV Product Strategy",
    company: "Tata Motors",
    location: "Pune",
    locationType: "Onsite" as const,
    jobType: "Full-Time" as const,
    salaryRange: "₹10–13 LPA",
    skills: ["Product Strategy", "Excel", "Market Research", "Operations"],
    description:
      "Exciting opportunity for SSBES ITM MBA & BBA graduates to work on next-gen EV product rollouts in Pune.",
    referralAvailable: true,
    posterName: "Aditya Joshi",
    posterRefId: "ref-aditya-joshi",
    daysLeft: 18,
  },
];

export const REFERENCE_EVENTS = [
  {
    refId: "ref-event-1",
    title: "SSBES ITM Grand Alumni Homecoming & Silver Jubilee Meet",
    description: `Join alumni, faculty, and students back on our ${INSTITUTE_INFO.campusArea} campus at ${INSTITUTE_INFO.address} for keynote talks, networking lunch, and campus tour.`,
    eventType: "In-Person" as const,
    category: "Reunion",
    daysAhead: 14,
    location: "SSBES ITM Auditorium, VIP Road, Nanded",
    capacity: 250,
    attendeesCount: 84,
  },
  {
    refId: "ref-event-2",
    title: "Cracking Product-Based Tech Interviews: Live Alumni AMA",
    description:
      "Interactive virtual workshop with SSBES ITM alumni from Google, Microsoft, and Razorpay covering DSA, system design, and resume crafting.",
    eventType: "Virtual" as const,
    category: "Tech Talk",
    daysAhead: 7,
    location: "Google Meet (Online)",
    capacity: 300,
    attendeesCount: 142,
  },
  {
    refId: "ref-event-3",
    title: "Pune Chapter Networking Dinner & Career Conclave",
    description:
      "Informal evening meetup for SSBES ITM alumni working in Pune across IT, Management, and FinTech.",
    eventType: "Hybrid" as const,
    category: "Campus Meet",
    daysAhead: 21,
    location: "Hinjewadi Phase 1, Pune + Livestream",
    capacity: 80,
    attendeesCount: 46,
  },
];

export const REFERENCE_GROUPS = [
  {
    refId: "ref-group-1",
    name: "SSBES ITM MCA & M.Sc. CS Circle",
    slug: "ssbes-itm-mca-msc-cs",
    description:
      "Official department circle for MCA & M.Sc. Computer Science alumni and scholars.",
    category: "Department" as const,
    program: ACADEMIC_PROGRAMS[3],
    city: "Nanded",
    membersCount: 128,
  },
  {
    refId: "ref-group-2",
    name: "Bengaluru & Pune Tech Chapter",
    slug: "bengaluru-pune-tech-chapter",
    description:
      "Regional chapter for SSBES ITM alumni working in Bengaluru and Pune tech hubs.",
    category: "City" as const,
    program: "",
    city: "Bengaluru / Pune",
    membersCount: 94,
  },
  {
    refId: "ref-group-3",
    name: "BBA & MBA Management Leaders",
    slug: "bba-mba-management-leaders",
    description:
      "Connecting management graduates, entrepreneurs, and corporate leaders from SSBES ITM.",
    category: "Department" as const,
    program: ACADEMIC_PROGRAMS[4],
    city: "Pune / Mumbai",
    membersCount: 76,
  },
  {
    refId: "ref-group-4",
    name: "Class of 2026 Placement Prep",
    slug: "class-of-2026-placement-prep",
    description:
      "Peer prep group for coding rounds, aptitude, and alumni mock interviews.",
    category: "Batch" as const,
    program: "",
    city: "Nanded",
    membersCount: 65,
  },
];
