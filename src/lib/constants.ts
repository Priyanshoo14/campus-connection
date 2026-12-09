export const INSTITUTE_INFO = {
  platformName: "AlumniConnect",
  institutionName:
    "Shri Sharda Bhavan Education Society's Institute of Technology & Management",
  shortName: "SSBES ITM",
  instituteCode: "2119",
  established: "1997",
  address: "VIP Road, Nanded – 431602, Maharashtra",
  phone: "02462 254850",
  email: "director@ssbesitm.org",
  website: "www.ssbesitm.org",
  websiteUrl: "https://www.ssbesitm.org",
  affiliation: "Swami Ramanand Teerth Marathwada University, Nanded",
  accreditation: "NAAC Grade B, CGPA 2.49",
  approval: "AICTE, Government of Maharashtra",
  campusArea: "Over 2.5 acres",
} as const;

export const ACADEMIC_PROGRAMS = [
  "BCA (Bachelor of Computer Applications)",
  "B.Sc. Computer Science",
  "BBA (Bachelor of Business Administration)",
  "MCA (Master of Computer Applications)",
  "MBA (Master of Business Administration)",
  "M.Sc. Computer Science",
] as const;

export type AcademicProgram = (typeof ACADEMIC_PROGRAMS)[number];

export const USER_ROLES = ["student", "alumni", "faculty", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["pending", "approved", "rejected"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const MENTOR_TOPICS = [
  "Software Engineering",
  "Full-Stack & Cloud",
  "Data Science & AI",
  "Product & Management",
  "MBA & Entrepreneurship",
  "Campus Placements & DSA",
  "Resume & Mock Interviews",
  "Higher Studies & Abroad",
] as const;

export const BATCH_YEARS = Array.from(
  { length: 2029 - 1997 + 1 },
  (_, i) => String(2029 - i)
);
