"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/components/AuthContext";

interface JobItem {
  _id: string;
  title: string;
  company: string;
  location: string;
  locationType: "Onsite" | "Remote" | "Hybrid";
  jobType: "Full-Time" | "Internship" | "Part-Time" | "Contract";
  salaryRange: string;
  skills: string[];
  description: string;
  referralAvailable: boolean;
  deadline: string;
  applicationsCount: number;
  postedBy?: {
    _id: string;
    name: string;
    avatar?: string;
    role: string;
    batch?: string;
  };
}

export default function JobsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [jobType, setJobType] = useState("");
  const [locationType, setLocationType] = useState("");
  const [referralOnly, setReferralOnly] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [newLocationType, setNewLocationType] = useState<
    "Onsite" | "Remote" | "Hybrid"
  >("Hybrid");
  const [newJobType, setNewJobType] = useState<
    "Full-Time" | "Internship" | "Part-Time" | "Contract"
  >("Full-Time");
  const [salaryRange, setSalaryRange] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [description, setDescription] = useState("");
  const [applyUrl, setApplyUrl] = useState("");
  const [deadline, setDeadline] = useState("");
  const [referralAvailable, setReferralAvailable] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (jobType) params.set("jobType", jobType);
      if (locationType) params.set("locationType", locationType);
      if (referralOnly) params.set("referralOnly", "true");

      const res = await fetch(`/api/jobs?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, jobType, locationType, referralOnly]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (jobType) params.set("jobType", jobType);
        if (locationType) params.set("locationType", locationType);
        if (referralOnly) params.set("referralOnly", "true");

        const res = await fetch(`/api/jobs?${params.toString()}`, {
          cache: "no-store",
        });
        if (active && res.ok) {
          const data = await res.json();
          setJobs(data.jobs || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [q, jobType, locationType, referralOnly]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          company,
          location,
          locationType: newLocationType,
          jobType: newJobType,
          salaryRange,
          skills: skillsText,
          description,
          applyUrl,
          deadline,
          referralAvailable,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to post job.");
      } else {
        setShowCreate(false);
        setTitle("");
        setCompany("");
        setLocation("");
        setSalaryRange("");
        setSkillsText("");
        setDescription("");
        setApplyUrl("");
        setDeadline("");
        loadJobs();
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-14">
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white py-10 px-4">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 mb-2">
              <Briefcase className="h-3.5 w-3.5" />
              Career Opportunities • SSBES ITM Network
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Jobs & Alumni Referrals
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Explore full-time roles and internships shared directly by verified
              SSBES ITM alumni.
            </p>
          </div>

          <button
            onClick={() => {
              if (!user) {
                router.push("/login");
                return;
              }
              setShowCreate(true);
            }}
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-bold text-indigo-900 shadow-sm hover:bg-indigo-50 transition self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            Post Job / Referral
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Filters */}
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, company, skills, or city..."
              className="w-full rounded-xl border border-gray-200 bg-slate-50/70 pl-10 pr-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">All Role Types</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Internship">Internship</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Contract">Contract</option>
          </select>

          <select
            value={locationType}
            onChange={(e) => setLocationType(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">All Work Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Onsite">Onsite</option>
          </select>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={referralOnly}
              onChange={(e) => setReferralOnly(e.target.checked)}
              className="rounded border-gray-300 text-indigo-700"
            />
            Alumni Referral Only
          </label>
        </div>

        {/* Job Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-3xl border border-gray-100 bg-white p-5"
              />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
            <p className="text-sm font-bold text-slate-800">
              No matching job openings found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {jobs.map((job) => (
              <Link
                key={job._id}
                href={`/jobs/${job._id}`}
                className="group flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md hover:border-indigo-100 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900 group-hover:text-indigo-700">
                        {job.title}
                      </h2>
                      <p className="text-xs font-semibold text-indigo-700 flex items-center gap-1.5 mt-0.5">
                        <Building2 className="h-3.5 w-3.5" />
                        {job.company}
                      </p>
                    </div>
                    {job.referralAvailable && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 shrink-0">
                        <CheckCircle2 className="h-3 w-3" />
                        Referral Available
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {job.location} ({job.locationType})
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {job.jobType}
                    </span>
                    {job.salaryRange && (
                      <span className="font-semibold text-slate-700">
                        {job.salaryRange}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  {job.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.slice(0, 5).map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {job.postedBy && (
                      <>
                        <Avatar
                          src={job.postedBy.avatar}
                          name={job.postedBy.name}
                          size="xs"
                        />
                        <span className="text-[11px] text-slate-600">
                          Posted by{" "}
                          <strong className="text-slate-800">
                            {job.postedBy.name}
                          </strong>
                        </span>
                      </>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Due{" "}
                    {new Date(job.deadline).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create Job Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setShowCreate(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Post Job or Referral Opportunity
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Role Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Software Development Engineer I"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company
                </label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Microsoft"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Pune / Hyderabad"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Job Type
                </label>
                <select
                  value={newJobType}
                  onChange={(e) =>
                    setNewJobType(e.target.value as typeof newJobType)
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Mode
                </label>
                <select
                  value={newLocationType}
                  onChange={(e) =>
                    setNewLocationType(e.target.value as typeof newLocationType)
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                >
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                  <option value="Onsite">Onsite</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Salary / Stipend Range
                </label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  placeholder="e.g., ₹10–14 LPA"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Application Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="React, TypeScript, Node.js, SQL"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description & Eligibility
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role, eligibility for SSBES ITM graduates, and interview process..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  External Careers Link (optional)
                </label>
                <input
                  type="url"
                  value={applyUrl}
                  onChange={(e) => setApplyUrl(e.target.value)}
                  placeholder="https://careers.company.com/..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={referralAvailable}
                  onChange={(e) => setReferralAvailable(e.target.checked)}
                />
                I can offer internal alumni referrals for qualified applicants
              </label>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-700 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Publish Job Opportunity
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
