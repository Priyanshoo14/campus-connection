"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bell,
  Briefcase,
  Calendar,
  Edit3,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Users,
  UsersRound,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/components/AuthContext";

interface DashboardData {
  stats: {
    connectionsCount: number;
    pendingRequestsCount: number;
    unreadMessagesCount: number;
    mentorshipCount: number;
    myPostsCount: number;
    postedJobsCount: number;
    groupsCount: number;
    rsvpsCount: number;
  };
  myApplications: Array<{
    _id: string;
    status: string;
    jobId?: { _id: string; title: string; company: string; jobType: string };
  }>;
  myEvents: Array<{
    _id: string;
    eventId?: {
      _id: string;
      title: string;
      date: string;
      location: string;
      eventType: string;
    };
  }>;
  myGroups: Array<{ _id: string; name: string; category: string }>;
  recentNotifications: Array<{
    _id: string;
    title: string;
    message: string;
    link: string;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/dashboard", { cache: "no-store" });
        if (res.ok) {
          setData(await res.json());
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading your dashboard...
      </div>
    );
  }

  const statCards = [
    {
      label: "Connections",
      value: data?.stats.connectionsCount ?? 0,
      href: "/connections",
      icon: Users,
      color: "text-indigo-700 bg-indigo-50",
    },
    {
      label: "Unread Messages",
      value: data?.stats.unreadMessagesCount ?? 0,
      href: "/messages",
      icon: MessageSquare,
      color: "text-rose-700 bg-rose-50",
    },
    {
      label: "Mentorships",
      value: data?.stats.mentorshipCount ?? 0,
      href: "/mentorship",
      icon: GraduationCap,
      color: "text-purple-700 bg-purple-50",
    },
    {
      label: "My Events",
      value: data?.stats.rsvpsCount ?? 0,
      href: "/events",
      icon: Calendar,
      color: "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={user?.avatar}
              name={user?.name || "Member"}
              size="xl"
              className="ring-4 ring-white/20"
            />
            <div>
              <div className="flex items-center gap-2 text-xs text-indigo-200 font-semibold">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Personal Activity Dashboard
              </div>
              <h1 className="text-2xl font-extrabold mt-0.5">
                Welcome, {user?.name}
              </h1>
              <p className="text-xs text-indigo-100 mt-0.5">
                {user?.program}
                {user?.batch ? ` • Batch ${user.batch}` : ""} •{" "}
                <span className="uppercase font-bold">{user?.role}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/profile/edit"
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-bold text-indigo-900 hover:bg-indigo-50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Profile
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 hover:bg-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin Panel
              </Link>
            )}
          </div>
        </div>

        {/* Pending Verification Banner for Alumni */}
        {user?.status === "pending" && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">
                Your Alumni Account is Pending Verification
              </p>
              <p className="mt-0.5 text-amber-800">
                An SSBES ITM administrator will verify your alumni batch details
                shortly. Once approved, your profile will be visible in the
                public directory and you can post referrals.
              </p>
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    {card.label}
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {card.value}
                  </p>
                </div>
                <div className={`rounded-2xl p-3 ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Job Applications */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-indigo-600" />
                My Job & Referral Applications
              </h2>
              <Link
                href="/jobs"
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                Browse Jobs
              </Link>
            </div>
            {data?.myApplications?.length ? (
              <div className="space-y-2.5">
                {data.myApplications.map((app) => (
                  <Link
                    key={app._id}
                    href={app.jobId ? `/jobs/${app.jobId._id}` : "/jobs"}
                    className="flex items-center justify-between rounded-2xl bg-slate-50 p-3 hover:bg-indigo-50/60"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {app.jobId?.title || "Job Opportunity"}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {app.jobId?.company} • {app.jobId?.jobType}
                      </p>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                      {app.status}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                You haven&apos;t applied for any roles yet.
              </p>
            )}
          </div>

          {/* Registered Events */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-600" />
                Upcoming Registered Events
              </h2>
              <Link
                href="/events"
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                Explore Events
              </Link>
            </div>
            {data?.myEvents?.length ? (
              <div className="space-y-2.5">
                {data.myEvents.map((reg) => (
                  <Link
                    key={reg._id}
                    href={
                      reg.eventId ? `/events/${reg.eventId._id}` : "/events"
                    }
                    className="block rounded-2xl bg-slate-50 p-3 hover:bg-indigo-50/60"
                  >
                    <p className="text-xs font-bold text-slate-900">
                      {reg.eventId?.title || "Campus Event"}
                    </p>
                    {reg.eventId && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {new Date(reg.eventId.date).toLocaleDateString("en-IN")}{" "}
                        • {reg.eventId.location}
                      </p>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No event RSVPs yet. Check out upcoming campus events!
              </p>
            )}
          </div>

          {/* Community Circles */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <UsersRound className="h-4 w-4 text-indigo-600" />
                My Community Circles
              </h2>
              <Link
                href="/community"
                className="text-xs font-semibold text-indigo-700 hover:underline"
              >
                All Circles
              </Link>
            </div>
            {data?.myGroups?.length ? (
              <div className="flex flex-wrap gap-2">
                {data.myGroups.map((g) => (
                  <Link
                    key={g._id}
                    href={`/community/groups/${g._id}`}
                    className="rounded-2xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Join batch or city chapters in the Community tab.
              </p>
            )}
          </div>

          {/* Recent Notifications */}
          <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600" />
              Recent Activity & Alerts
            </h2>
            {data?.recentNotifications?.length ? (
              <div className="space-y-2">
                {data.recentNotifications.map((n) => (
                  <Link
                    key={n._id}
                    href={n.link || "/"}
                    className="block rounded-2xl bg-slate-50 p-3 hover:bg-indigo-50/60"
                  >
                    <p className="text-xs font-bold text-slate-800">
                      {n.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {n.message}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No recent notifications.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
