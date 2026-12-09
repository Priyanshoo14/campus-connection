"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  GraduationCap,
  Loader2,
  Save,
  Sparkles,
} from "lucide-react";
import {
  ACADEMIC_PROGRAMS,
  BATCH_YEARS,
  MENTOR_TOPICS,
} from "@/lib/constants";
import { useAuth } from "./AuthContext";
import Avatar from "./Avatar";
import ImageUploadField from "./ImageUploadField";

export default function ProfileFormClient({
  mode = "edit",
}: {
  mode?: "onboarding" | "edit";
}) {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [program, setProgram] = useState<string>(ACADEMIC_PROGRAMS[0]);
  const [batch, setBatch] = useState("2024");
  const [headline, setHeadline] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [city, setCity] = useState("");
  const [bio, setBio] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [experienceYears, setExperienceYears] = useState(0);

  // Mentor fields
  const [isMentor, setIsMentor] = useState(false);
  const [mentorTopics, setMentorTopics] = useState<string[]>([]);
  const [mentorAvailability, setMentorAvailability] = useState("");
  const [mentorBio, setMentorBio] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          const u = data.user;
          const p = data.profile;
          if (u) {
            setName(u.name || "");
            setAvatar(u.avatar || "");
            setProgram(u.program || ACADEMIC_PROGRAMS[0]);
            setBatch(u.batch || "2024");
          }
          if (p) {
            setHeadline(p.headline || "");
            setCompany(p.company || "");
            setJobTitle(p.jobTitle || "");
            setCity(p.city || "");
            setBio(p.bio || "");
            setSkillsText(
              Array.isArray(p.skills) ? p.skills.join(", ") : ""
            );
            setLinkedinUrl(p.linkedinUrl || "");
            setGithubUrl(p.githubUrl || "");
            setPortfolioUrl(p.portfolioUrl || "");
            setExperienceYears(p.experienceYears || 0);
            setIsMentor(Boolean(p.isMentor));
            setMentorTopics(Array.isArray(p.mentorTopics) ? p.mentorTopics : []);
            setMentorAvailability(p.mentorAvailability || "");
            setMentorBio(p.mentorBio || "");
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const toggleTopic = (topic: string) => {
    setMentorTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          avatar,
          program,
          batch,
          headline,
          company,
          jobTitle,
          city,
          bio,
          skills: skillsText,
          linkedinUrl,
          githubUrl,
          portfolioUrl,
          experienceYears,
          isMentor,
          mentorTopics,
          mentorAvailability,
          mentorBio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save profile.");
      } else {
        await refreshUser();
        setSavedMsg("Profile saved successfully!");
        if (mode === "onboarding") {
          router.push("/dashboard");
        }
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-10 px-4">
      <div className="mx-auto max-w-3xl rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 px-6 py-7 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200 mb-1">
            <GraduationCap className="h-4 w-4" />
            SSBES ITM Nanded • AlumniConnect Profile
          </div>
          <h1 className="text-2xl font-bold">
            {mode === "onboarding"
              ? "Complete Your Profile"
              : "Edit Your Profile"}
          </h1>
          <p className="text-xs text-indigo-100 mt-1">
            Help alumni, students, and recruiters discover your expertise and
            mentorship availability.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              {error}
            </div>
          )}
          {savedMsg && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </div>
          )}

          {/* Avatar preview & upload */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-gray-100 bg-slate-50/70 p-4">
            <Avatar src={avatar} name={name || "User"} size="xl" />
            <div className="flex-1">
              <ImageUploadField
                label="Profile Avatar (Cloudflare R2 Upload or Direct URL)"
                value={avatar}
                onChange={setAvatar}
                folder="avatars"
                placeholder="https://... (avatar image URL)"
              />
            </div>
          </div>

          {/* Core Academic & Career Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                City / Location
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., Pune, Bengaluru, Nanded"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Academic Program
              </label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {ACADEMIC_PROGRAMS.map((prog) => (
                  <option key={prog} value={prog}>
                    {prog}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Batch Year
              </label>
              <select
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {BATCH_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Professional Headline
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g., Senior Software Engineer at Google | SSBES ITM MCA '19"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Current Company / Organization
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Microsoft, TCS, SSBES ITM"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Job Title / Role
              </label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Product Manager, Full-Stack Student"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Bio / About You
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your journey from SSBES ITM, interests, and what you're working on..."
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="React, TypeScript, Node.js, MongoDB, Product Strategy"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                GitHub URL
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Portfolio / Website URL
              </label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Become a Mentor Toggle */}
          <div className="rounded-3xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-indigo-700" />
                  Become a Mentor
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Volunteer to guide SSBES ITM students and fellow alumni via
                  1:1 sessions.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isMentor}
                onClick={() => setIsMentor(!isMentor)}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                  isMentor ? "bg-indigo-700" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    isMentor ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {isMentor && (
              <div className="space-y-4 pt-2 border-t border-indigo-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Mentorship Topics
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MENTOR_TOPICS.map((topic) => {
                      const selected = mentorTopics.includes(topic);
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleTopic(topic)}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? "bg-indigo-700 text-white"
                              : "bg-white border border-gray-200 text-slate-600 hover:bg-indigo-50"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Weekly Availability
                  </label>
                  <input
                    type="text"
                    value={mentorAvailability}
                    onChange={(e) => setMentorAvailability(e.target.value)}
                    placeholder="e.g., Saturdays 5 PM – 7 PM IST"
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Mentor Bio (How you can help)
                  </label>
                  <textarea
                    rows={2}
                    value={mentorBio}
                    onChange={(e) => setMentorBio(e.target.value)}
                    placeholder="e.g., Happy to review resumes, conduct mock DSA interviews, and advise on MCA placements."
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-700 px-6 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving
                ? "Saving..."
                : mode === "onboarding"
                  ? "Save & Enter Dashboard"
                  : "Save Profile Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
