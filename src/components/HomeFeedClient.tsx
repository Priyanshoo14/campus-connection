"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flame,
  GraduationCap,
  ImagePlus,
  Loader2,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  UsersRound,
} from "lucide-react";
import { INSTITUTE_INFO } from "@/lib/constants";
import { useAuth } from "./AuthContext";
import Avatar from "./Avatar";
import ConnectionButton from "./ConnectionButton";
import ImageUploadField from "./ImageUploadField";
import InstituteInfoModal from "./InstituteInfoModal";
import PostCard, { type PostItem } from "./PostCard";
import type { ConnectionState } from "@/lib/format";

interface StatsData {
  metrics: {
    alumniConnected: number;
    partnerCompanies: number;
    upcomingEvents: number;
    activeReferrals: number;
  };
  spotlight: Array<{
    _id: string;
    name: string;
    avatar?: string;
    program?: string;
    batch?: string;
    headline?: string;
    company?: string;
    jobTitle?: string;
    city?: string;
    isMentor?: boolean;
    connectionStatus?: { state: ConnectionState; connectionId?: string };
  }>;
  upcomingEvents: Array<{
    _id: string;
    title: string;
    date: string;
    location: string;
    eventType: string;
    capacity: number;
    attendeesCount: number;
    isRegistered: boolean;
  }>;
  trendingReferrals: Array<{
    _id: string;
    title: string;
    company: string;
    location: string;
    jobType: string;
    referralAvailable: boolean;
  }>;
  chapters: Array<{
    _id: string;
    name: string;
    slug: string;
    category: string;
    membersCount: number;
  }>;
}

const FEED_TABS = [
  { id: "all", label: "All Updates" },
  { id: "following", label: "Following & Connections" },
  { id: "mentors_corner", label: "Mentors Corner" },
  { id: "trending", label: "Famous & Trending" },
  { id: "milestone", label: "Milestones" },
  { id: "hiring_referral", label: "Hiring & Referrals" },
] as const;

export default function HomeFeedClient() {
  const { user } = useAuth();
  const router = useRouter();
  const [infoOpen, setInfoOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [stats, setStats] = useState<StatsData | null>(null);

  // Composer state
  const [content, setContent] = useState("");
  const [category, setCategory] =
    useState<PostItem["category"]>("update");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(
          `/api/posts?tab=${encodeURIComponent(activeTab)}`,
          { cache: "no-store" }
        );
        if (active && res.ok) {
          const data = await res.json();
          setPosts(data.posts || []);
        }
      } finally {
        if (active) setLoadingPosts(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab]);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetch("/api/stats", { cache: "no-store" });
      if (active && res.ok) {
        const data = await res.json();
        setStats(data);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!content.trim() || posting) return;

    setPosting(true);
    setPostError(null);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          imageUrl: imageUrl.trim(),
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPostError(data.error || "Unable to publish post.");
      } else if (data.post) {
        setPosts((prev) => [data.post, ...prev]);
        setContent("");
        setImageUrl("");
        setShowImageInput(false);
      }
    } finally {
      setPosting(false);
    }
  };

  const handleEventRsvp = async (eventId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/events/${eventId}/rsvp`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setStats((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          upcomingEvents: prev.upcomingEvents.map((ev) =>
            ev._id === eventId
              ? {
                  ...ev,
                  isRegistered: data.isRegistered,
                  attendeesCount: data.attendeesCount,
                }
              : ev
          ),
        };
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-14">
      {/* Top Institutional Hero Banner */}
      <section className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-indigo-100 backdrop-blur-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  Institute Code {INSTITUTE_INFO.instituteCode}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-indigo-100 backdrop-blur-sm">
                  <Award className="h-3.5 w-3.5 text-amber-300" />
                  {INSTITUTE_INFO.accreditation}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-indigo-100 backdrop-blur-sm">
                  Est. {INSTITUTE_INFO.established}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                {INSTITUTE_INFO.institutionName} ({INSTITUTE_INFO.shortName})
              </h1>

              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-indigo-100">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-purple-300" />
                  {INSTITUTE_INFO.address}
                </span>
                <span>•</span>
                <span>{INSTITUTE_INFO.affiliation}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => setInfoOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 text-xs font-bold text-indigo-900 shadow-sm hover:bg-indigo-50 transition"
                >
                  <Building2 className="h-4 w-4" />
                  Institute Info
                </button>
                <Link
                  href="/directory"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
                >
                  <Users className="h-4 w-4" />
                  Explore Directory
                </Link>
              </div>
            </div>

            {/* Live Network Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0 lg:w-80">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-sm">
                <p className="text-xl font-extrabold">
                  {stats?.metrics.alumniConnected ?? "—"}
                </p>
                <p className="text-[11px] font-medium text-indigo-200">
                  Alumni Connected
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-sm">
                <p className="text-xl font-extrabold">
                  {stats?.metrics.partnerCompanies ?? "—"}
                </p>
                <p className="text-[11px] font-medium text-indigo-200">
                  Partner Companies
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-sm">
                <p className="text-xl font-extrabold">
                  {stats?.metrics.upcomingEvents ?? "—"}
                </p>
                <p className="text-[11px] font-medium text-indigo-200">
                  Upcoming Events
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5 backdrop-blur-sm">
                <p className="text-xl font-extrabold">
                  {stats?.metrics.activeReferrals ?? "—"}
                </p>
                <p className="text-[11px] font-medium text-indigo-200">
                  Active Referrals
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Column Social Feed Layout */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT SIDEBAR */}
          <aside className="lg:col-span-3 space-y-5">
            {/* Profile or Guest Card */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar src={user.avatar} name={user.name} size="lg" />
                    <div className="min-w-0">
                      <Link
                        href={`/profile/${user._id}`}
                        className="block text-sm font-bold text-slate-900 hover:text-indigo-700 truncate"
                      >
                        {user.name}
                      </Link>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700 mt-0.5">
                        {user.role}
                        {user.status === "pending" && " (Pending Verification)"}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {user.profile?.headline ||
                      user.program ||
                      `${INSTITUTE_INFO.shortName} Member`}
                  </p>
                  {user.batch && (
                    <p className="text-xs font-medium text-slate-500">
                      {user.program} • Batch {user.batch}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href="/dashboard"
                      className="rounded-xl bg-indigo-50 py-2 text-center text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/profile/edit"
                      className="rounded-xl border border-gray-200 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Edit Profile
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    SSBES ITM Network
                  </div>
                  <h2 className="text-base font-bold text-slate-900">
                    Join the Official Alumni Community
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Connect with verified {INSTITUTE_INFO.shortName} alumni at
                    top tech & management firms, find 1:1 mentors, and unlock
                    campus referrals.
                  </p>
                  <div className="flex flex-col gap-2 pt-1">
                    <Link
                      href="/signup"
                      className="rounded-xl bg-gradient-to-r from-indigo-700 to-purple-700 py-2.5 text-center text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
                    >
                      Create Account
                    </Link>
                    <Link
                      href="/login"
                      className="rounded-xl border border-gray-200 py-2.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                    >
                      Sign In
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Regional Chapters & Circles */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-indigo-600" />
                  Chapters & Circles
                </h3>
                <Link
                  href="/community"
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-2">
                {stats?.chapters?.length ? (
                  stats.chapters.map((ch) => (
                    <Link
                      key={ch._id}
                      href={`/community/groups/${ch._id}`}
                      className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2.5 hover:bg-indigo-50/70 transition group"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700 truncate">
                          {ch.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {ch.category} • {ch.membersCount} members
                        </p>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    Explore batch & city chapters in Community.
                  </p>
                )}
              </div>
            </div>

            {/* Quick Navigation */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                Quick Platform Links
              </h3>
              {[
                { href: "/directory", label: "Alumni & Student Directory", icon: Users },
                { href: "/mentorship", label: "1:1 Mentorship Portal", icon: GraduationCap },
                { href: "/jobs", label: "Jobs & Referral Board", icon: Briefcase },
                { href: "/events", label: "Events & Reunions", icon: Calendar },
                { href: "/messages", label: "Direct Messages", icon: MessageSquare },
                { href: "/community", label: "Community Circles", icon: UsersRound },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition"
                  >
                    <Icon className="h-4 w-4 text-indigo-600" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </aside>

          {/* CENTER FEED */}
          <section className="lg:col-span-6 space-y-5">
            {/* Post Composer */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
              <form onSubmit={handleCreatePost} className="space-y-3">
                <div className="flex items-start gap-3">
                  <Avatar
                    src={user?.avatar}
                    name={user?.name || "Guest"}
                    size="md"
                  />
                  <div className="flex-1 space-y-2">
                    <textarea
                      rows={3}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder={
                        user
                          ? `Share a campus update, milestone, or job referral with ${INSTITUTE_INFO.shortName}...`
                          : "Sign in to share updates, milestones, or referrals..."
                      }
                      className="w-full resize-none rounded-2xl border border-gray-200 bg-slate-50/60 p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                {showImageInput && (
                  <div className="rounded-2xl bg-slate-50 p-3 border border-gray-100">
                    <ImageUploadField
                      label="Attach Post Image (optional)"
                      value={imageUrl}
                      onChange={setImageUrl}
                      folder="posts"
                      placeholder="https://... (paste image URL)"
                    />
                  </div>
                )}

                {postError && (
                  <p className="text-xs text-rose-600 font-medium">{postError}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as PostItem["category"])
                      }
                      className="rounded-xl border border-gray-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="update">Campus Update</option>
                      <option value="milestone">Career Milestone</option>
                      <option value="mentors_corner">Mentors Corner</option>
                      <option value="hiring_referral">Hiring & Referral</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setShowImageInput(!showImageInput)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                    >
                      <ImagePlus className="h-3.5 w-3.5 text-indigo-600" />
                      {showImageInput ? "Hide Image" : "Add Image"}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={posting || !content.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-700 to-purple-700 px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-50 transition"
                  >
                    {posting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    {posting ? "Publishing..." : "Post Update"}
                  </button>
                </div>
              </form>
            </div>

            {/* Feed Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {FEED_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-indigo-700 text-white shadow-sm"
                        : "bg-white border border-gray-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Feed Posts */}
            {loadingPosts ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-44 animate-pulse rounded-3xl border border-gray-100 bg-white p-5"
                  />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
                <p className="text-sm font-bold text-slate-800">
                  No posts in this feed yet
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {activeTab === "following" && !user
                    ? "Sign in and connect with alumni to see their updates here."
                    : "Be the first to share an update with the SSBES ITM community!"}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onDeleted={(id) =>
                      setPosts((prev) => prev.filter((p) => p._id !== id))
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* RIGHT SIDEBAR */}
          <aside className="lg:col-span-3 space-y-5">
            {/* Top Alumni Spotlight */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber-500" />
                  Alumni Spotlight
                </h3>
                <Link
                  href="/directory?role=alumni"
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  See all
                </Link>
              </div>
              <div className="space-y-3">
                {stats?.spotlight?.length ? (
                  stats.spotlight.map((alum) => (
                    <div
                      key={alum._id}
                      className="flex items-center justify-between gap-2.5 rounded-2xl bg-slate-50/80 p-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Link href={`/profile/${alum._id}`}>
                          <Avatar
                            src={alum.avatar}
                            name={alum.name}
                            size="sm"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/profile/${alum._id}`}
                            className="block text-xs font-bold text-slate-900 hover:text-indigo-700 truncate"
                          >
                            {alum.name}
                          </Link>
                          <p className="text-[11px] text-slate-500 truncate">
                            {alum.jobTitle
                              ? `${alum.jobTitle} @ ${alum.company}`
                              : alum.company || alum.program}
                          </p>
                        </div>
                      </div>
                      <ConnectionButton
                        targetUserId={alum._id}
                        initialState={alum.connectionStatus?.state || "none"}
                        connectionId={alum.connectionStatus?.connectionId}
                        compact
                      />
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    Verified alumni will appear here once seeded.
                  </p>
                )}
              </div>
            </div>

            {/* Upcoming Public Campus Events */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-indigo-600" />
                  Upcoming Events
                </h3>
                <Link
                  href="/events"
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  All events
                </Link>
              </div>
              <div className="space-y-3">
                {stats?.upcomingEvents?.length ? (
                  stats.upcomingEvents.map((ev) => (
                    <div
                      key={ev._id}
                      className="rounded-2xl border border-gray-100 bg-slate-50/60 p-3 space-y-2"
                    >
                      <Link
                        href={`/events/${ev._id}`}
                        className="block text-xs font-bold text-slate-900 hover:text-indigo-700"
                      >
                        {ev.title}
                      </Link>
                      <p className="text-[11px] text-slate-500">
                        {new Date(ev.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}{" "}
                        • {ev.eventType}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-500">
                          {ev.attendeesCount}/{ev.capacity} attending
                        </span>
                        <button
                          onClick={() => handleEventRsvp(ev._id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            ev.isRegistered
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-indigo-700 text-white hover:bg-indigo-800"
                          }`}
                        >
                          {ev.isRegistered ? "Going ✓" : "1-Click RSVP"}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    No upcoming public events scheduled.
                  </p>
                )}
              </div>
            </div>

            {/* Trending Alumni Referrals */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-rose-500" />
                  Trending Referrals
                </h3>
                <Link
                  href="/jobs"
                  className="text-xs font-semibold text-indigo-700 hover:underline"
                >
                  Job board
                </Link>
              </div>
              <div className="space-y-2.5">
                {stats?.trendingReferrals?.length ? (
                  stats.trendingReferrals.map((job) => (
                    <Link
                      key={job._id}
                      href={`/jobs/${job._id}`}
                      className="block rounded-2xl bg-slate-50/80 p-3 hover:bg-indigo-50/60 transition"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          {job.title}
                        </p>
                        {job.referralAvailable && (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 shrink-0">
                            Referral
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {job.company} • {job.location} ({job.jobType})
                      </p>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">
                    Visit the Jobs board for open roles.
                  </p>
                )}
              </div>
            </div>

            {/* Institutional Trust Card */}
            <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-purple-50/60 p-5 space-y-2">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Verified Campus Network
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {INSTITUTE_INFO.institutionName} ({INSTITUTE_INFO.shortName}),{" "}
                {INSTITUTE_INFO.address}. {INSTITUTE_INFO.accreditation}.
              </p>
              <button
                onClick={() => setInfoOpen(true)}
                className="text-xs font-bold text-indigo-700 hover:underline"
              >
                View Institute Credentials →
              </button>
            </div>
          </aside>
        </div>
      </main>

      <InstituteInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  );
}
