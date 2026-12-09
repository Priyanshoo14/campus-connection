"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Send,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import ImageUploadField from "@/components/ImageUploadField";
import { useAuth } from "@/components/AuthContext";

interface JobDetail {
  _id: string;
  title: string;
  company: string;
  location: string;
  locationType: string;
  jobType: string;
  salaryRange: string;
  skills: string[];
  description: string;
  applyUrl?: string;
  referralAvailable: boolean;
  deadline: string;
  isActive: boolean;
  applicationsCount: number;
  postedBy?: {
    _id: string;
    name: string;
    avatar?: string;
    role: string;
    program?: string;
    batch?: string;
  };
}

interface ApplicationItem {
  _id: string;
  resumeUrl: string;
  coverNote: string;
  status: "submitted" | "shortlisted" | "referred" | "rejected";
  createdAt: string;
  applicant?: {
    _id: string;
    name: string;
    avatar?: string;
    program?: string;
    batch?: string;
    email?: string;
  } | null;
}

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();

  const [job, setJob] = useState<JobDetail | null>(null);
  const [myApplication, setMyApplication] = useState<ApplicationItem | null>(
    null
  );
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [resumeUrl, setResumeUrl] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadJob = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setJob(data.job);
        setMyApplication(data.myApplication || null);
        setApplications(data.applications || []);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/jobs/${id}`, { cache: "no-store" });
        if (active && res.ok) {
          const data = await res.json();
          setJob(data.job);
          setMyApplication(data.myApplication || null);
          setApplications(data.applications || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    setError(null);
    setApplying(true);
    try {
      const res = await fetch(`/api/jobs/${id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeUrl, coverNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit application.");
      } else {
        setMyApplication(data.application);
        loadJob();
      }
    } finally {
      setApplying(false);
    }
  };

  const handleStatusUpdate = async (
    applicationId: string,
    applicationStatus: string
  ) => {
    const res = await fetch(`/api/jobs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId, applicationStatus }),
    });
    if (res.ok) loadJob();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading job details...
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="text-sm font-bold text-slate-800">Job not found</p>
        <Link
          href="/jobs"
          className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Job Board
        </Link>
      </div>
    );
  }

  const isOwner =
    user && (user._id === job.postedBy?._id || user.role === "admin");

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Jobs & Referrals
        </Link>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {job.title}
                </h1>
                {job.referralAvailable && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Alumni Referral
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-indigo-700 flex items-center gap-1.5 mt-1">
                <Building2 className="h-4 w-4" />
                {job.company}
              </p>
            </div>

            {job.applyUrl && (
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                Company Careers Link
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="flex flex-wrap gap-3 text-xs text-slate-600 border-y border-gray-100 py-3">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
              {job.location} ({job.locationType})
            </span>
            <span>•</span>
            <span className="font-semibold">{job.jobType}</span>
            <span>•</span>
            <span className="font-semibold">{job.salaryRange}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-indigo-600" />
              Deadline: {new Date(job.deadline).toLocaleDateString("en-IN")}
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Role Description & Eligibility
            </h2>
            <p className="whitespace-pre-line text-sm text-slate-700 leading-relaxed">
              {job.description}
            </p>
          </div>

          {job.skills?.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">Key Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.postedBy && (
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
              <Avatar
                src={job.postedBy.avatar}
                name={job.postedBy.name}
                size="md"
              />
              <div>
                <Link
                  href={`/profile/${job.postedBy._id}`}
                  className="text-xs font-bold text-slate-900 hover:text-indigo-700"
                >
                  Posted by {job.postedBy.name}
                </Link>
                <p className="text-[11px] text-slate-500">
                  {job.postedBy.program} • Batch {job.postedBy.batch}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Apply Section */}
        {!isOwner && (
          <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm">
            {myApplication ? (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-1">
                <p className="text-sm font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Application Submitted ({myApplication.status.toUpperCase()})
                </p>
                <p className="text-xs text-emerald-700">
                  Resume: {myApplication.resumeUrl}
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <h2 className="text-base font-bold text-slate-900">
                  Apply / Request Alumni Referral
                </h2>
                {error && (
                  <p className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                    {error}
                  </p>
                )}
                <ImageUploadField
                  label="Resume PDF (Upload to R2 or Paste Drive/Portfolio Resume URL)"
                  value={resumeUrl}
                  onChange={setResumeUrl}
                  folder="resumes"
                  accept="application/pdf,image/*"
                  placeholder="https://drive.google.com/... (Resume link)"
                />
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cover Note / Why you&apos;re a strong fit
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Highlight your projects, skills, and SSBES ITM academic background..."
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={applying}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-700 px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                >
                  {applying ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Submit Application
                </button>
              </form>
            )}
          </div>
        )}

        {/* Applicants list for poster/admin */}
        {isOwner && (
          <div className="rounded-3xl border border-gray-100 bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Applicants ({applications.length})
            </h2>
            {applications.length === 0 ? (
              <p className="text-xs text-slate-500">No applications yet.</p>
            ) : (
              <div className="space-y-3">
                {applications.map((app) => (
                  <div
                    key={app._id}
                    className="rounded-2xl border border-gray-100 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={app.applicant?.avatar}
                          name={app.applicant?.name || "Applicant"}
                          size="sm"
                        />
                        <div>
                          <Link
                            href={`/profile/${app.applicant?._id}`}
                            className="text-xs font-bold text-slate-900 hover:text-indigo-700"
                          >
                            {app.applicant?.name}
                          </Link>
                          <p className="text-[11px] text-slate-500">
                            {app.applicant?.program} • Batch{" "}
                            {app.applicant?.batch}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 mt-1">
                        {app.coverNote}
                      </p>
                      <a
                        href={app.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        View Resume <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>

                    <select
                      value={app.status}
                      onChange={(e) =>
                        handleStatusUpdate(app._id, e.target.value)
                      }
                      className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="referred">Referred</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
