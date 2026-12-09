"use client";

import React, { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Code2,
  ExternalLink,
  Globe,
  GraduationCap,
  Link2,
  MapPin,
  MessageSquare,
  Sparkles,
  Users,
} from "lucide-react";
import type { ConnectionState } from "@/lib/format";
import Avatar from "@/components/Avatar";
import ConnectionButton from "@/components/ConnectionButton";
import { useAuth } from "@/components/AuthContext";

interface ProfileDetail {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  avatar?: string;
  program?: string;
  batch?: string;
  connectionsCount: number;
  connectionStatus: { state: ConnectionState; connectionId?: string };
  profile?: {
    headline?: string;
    company?: string;
    jobTitle?: string;
    city?: string;
    bio?: string;
    skills?: string[];
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    isMentor?: boolean;
    mentorTopics?: string[];
    mentorAvailability?: string;
    mentorBio?: string;
    experienceYears?: number;
  } | null;
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState<ProfileDetail | null>(null);
  const [posts, setPosts] = useState<
    Array<{ _id: string; content: string; category: string; createdAt: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/users/${id}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setProfileUser(data.user);
          setPosts(data.posts || []);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading member profile...
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-center p-6">
        <p className="text-base font-bold text-slate-800">Member not found</p>
        <Link
          href="/directory"
          className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Directory
        </Link>
      </div>
    );
  }

  const p = profileUser.profile;
  const isMe = currentUser?._id === profileUser._id;

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header Card */}
        <div className="rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900" />
          <div className="px-6 pb-6">
            <div className="-mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <Avatar
                  src={profileUser.avatar}
                  name={profileUser.name}
                  size="xl"
                  className="ring-4 ring-white"
                />
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                      {profileUser.name}
                    </h1>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold uppercase text-indigo-700">
                      {profileUser.role}
                    </span>
                    {p?.isMentor && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                        <Sparkles className="h-3 w-3" />
                        Mentor
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {p?.headline ||
                      (p?.jobTitle && p?.company
                        ? `${p.jobTitle} at ${p.company}`
                        : profileUser.program || "SSBES ITM Nanded")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isMe ? (
                  <Link
                    href="/profile/edit"
                    className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
                  >
                    Edit My Profile
                  </Link>
                ) : (
                  <>
                    <ConnectionButton
                      targetUserId={profileUser._id}
                      initialState={profileUser.connectionStatus.state}
                      connectionId={profileUser.connectionStatus.connectionId}
                    />
                    <Link
                      href={`/messages?with=${profileUser._id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-600 border-t border-gray-100 pt-4">
              {profileUser.program && (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  {profileUser.program}
                  {profileUser.batch ? ` • Batch ${profileUser.batch}` : ""}
                </span>
              )}
              {p?.company && (
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-indigo-600" />
                  {p.jobTitle ? `${p.jobTitle} at ` : ""}
                  {p.company}
                </span>
              )}
              {p?.city && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-indigo-600" />
                  {p.city}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-indigo-600" />
                {profileUser.connectionsCount} connections
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left Bio & Skills */}
          <div className="md:col-span-2 space-y-6">
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">About</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {p?.bio || "No bio added yet."}
              </p>
            </div>

            {p?.skills && p.skills.length > 0 && (
              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Skills & Expertise
                </h2>
                <div className="flex flex-wrap gap-2">
                  {p.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {posts.length > 0 && (
              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900">
                  Recent Campus Updates
                </h2>
                <div className="space-y-3">
                  {posts.map((post) => (
                    <div
                      key={post._id}
                      className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700"
                    >
                      <p className="whitespace-pre-line">{post.content}</p>
                      <p className="text-[11px] text-slate-400 mt-2">
                        {new Date(post.createdAt).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Links & Mentorship */}
          <div className="space-y-6">
            {p?.isMentor && (
              <div className="rounded-3xl border border-purple-100 bg-purple-50/40 p-6 space-y-3">
                <h2 className="text-sm font-bold text-purple-900 flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" />
                  1:1 Mentorship
                </h2>
                {p.mentorBio && (
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {p.mentorBio}
                  </p>
                )}
                {p.mentorAvailability && (
                  <p className="text-xs font-semibold text-purple-800">
                    Availability: {p.mentorAvailability}
                  </p>
                )}
                {p.mentorTopics && p.mentorTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {p.mentorTopics.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-purple-700 border border-purple-100"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                <Link
                  href="/mentorship"
                  className="block rounded-xl bg-purple-700 py-2 text-center text-xs font-bold text-white hover:bg-purple-800 transition"
                >
                  Request Mentorship Session
                </Link>
              </div>
            )}

            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-slate-900">
                Social & Links
              </h2>
              <div className="space-y-2 text-xs">
                {p?.linkedinUrl && (
                  <a
                    href={p.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <Link2 className="h-4 w-4 text-blue-600" />
                      LinkedIn
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {p?.githubUrl && (
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <Code2 className="h-4 w-4" />
                      GitHub
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {p?.portfolioUrl && (
                  <a
                    href={p.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <Globe className="h-4 w-4 text-emerald-600" />
                      Portfolio
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {!p?.linkedinUrl && !p?.githubUrl && !p?.portfolioUrl && (
                  <p className="text-slate-500">No external links shared.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
