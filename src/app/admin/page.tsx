"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import { INSTITUTE_INFO } from "@/lib/constants";

interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  role: "student" | "alumni" | "faculty" | "admin";
  status: "pending" | "approved" | "rejected";
  avatar?: string;
  program?: string;
  batch?: string;
  createdAt: string;
  profile?: {
    company?: string;
    jobTitle?: string;
    city?: string;
  } | null;
}

interface AdminStats {
  totalUsers: number;
  pendingApprovals: number;
  totalPosts: number;
  totalJobs: number;
  totalEvents: number;
  totalGroups: number;
  totalConnections: number;
  totalMentorships: number;
  roleBreakdown: {
    alumni: number;
    student: number;
    faculty: number;
    admin: number;
  };
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingUsers, setPendingUsers] = useState<AdminUserItem[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Admin access required.");
      } else {
        const data = await res.json();
        setStats(data.stats);
        setPendingUsers(data.pendingUsers || []);
        setUsers(data.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/overview", { cache: "no-store" });
        if (!active) return;
        if (!res.ok) {
          const d = await res.json();
          setError(d.error || "Admin access required.");
        } else {
          const data = await res.json();
          setStats(data.stats);
          setPendingUsers(data.pendingUsers || []);
          setUsers(data.users || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdateUser = async (
    userId: string,
    payload: { status?: string; role?: string }
  ) => {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await loadOverview();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading admin console...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
        <ShieldCheck className="h-10 w-10 text-rose-500" />
        <p className="text-base font-bold text-slate-900">{error}</p>
        <Link
          href="/dashboard"
          className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.program || "").toLowerCase().includes(q) ||
      (u.batch || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200 mb-2">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Verification & Governance • {INSTITUTE_INFO.shortName} (Code{" "}
              {INSTITUTE_INFO.instituteCode})
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              AlumniConnect Admin Panel
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Verify pending alumni registrations, manage roles, and monitor
              platform health.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 text-xs">
            Pending Verifications:{" "}
            <strong className="text-lg ml-1">
              {stats?.pendingApprovals ?? 0}
            </strong>
          </div>
        </div>

        {/* Platform Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Members", value: stats?.totalUsers ?? 0 },
            { label: "Alumni", value: stats?.roleBreakdown.alumni ?? 0 },
            { label: "Students", value: stats?.roleBreakdown.student ?? 0 },
            { label: "Posts Shared", value: stats?.totalPosts ?? 0 },
            { label: "Jobs & Referrals", value: stats?.totalJobs ?? 0 },
            { label: "Campus Events", value: stats?.totalEvents ?? 0 },
            { label: "Connections", value: stats?.totalConnections ?? 0 },
            { label: "Mentorships", value: stats?.totalMentorships ?? 0 },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <p className="text-xs font-semibold text-slate-500">{s.label}</p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Pending Alumni Verifications */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-amber-600" />
            Pending Alumni Verifications ({pendingUsers.length})
          </h2>

          {pendingUsers.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              All alumni registrations have been reviewed!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingUsers.map((u) => (
                <div
                  key={u._id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-amber-100 bg-amber-50/40 p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={u.avatar} name={u.name} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {u.name}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {u.email}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {u.program || "Program N/A"} • Batch{" "}
                        {u.batch || "N/A"}
                        {u.profile?.company ? ` • ${u.profile.company}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        handleUpdateUser(u._id, { status: "approved" })
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() =>
                        handleUpdateUser(u._id, { status: "rejected" })
                      }
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* All Users Management */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-600" />
              Member Management ({filteredUsers.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by name, email, program..."
                className="w-full rounded-xl border border-gray-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Member</th>
                  <th className="py-3 pr-4">Program & Batch</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Verification Status</th>
                  <th className="py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar src={u.avatar} name={u.name} size="sm" />
                        <div>
                          <p className="font-bold text-slate-900">{u.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      <p>{u.program || "—"}</p>
                      <p className="text-[11px] text-slate-400">
                        {u.batch ? `Batch ${u.batch}` : ""}
                      </p>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleUpdateUser(u._id, { role: e.target.value })
                        }
                        className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        <option value="student">student</option>
                        <option value="alumni">alumni</option>
                        <option value="faculty">faculty</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={u.status}
                        onChange={(e) =>
                          handleUpdateUser(u._id, { status: e.target.value })
                        }
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          u.status === "approved"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : u.status === "pending"
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : "border-rose-200 bg-rose-50 text-rose-700"
                        }`}
                      >
                        <option value="approved">approved</option>
                        <option value="pending">pending</option>
                        <option value="rejected">rejected</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/profile/${u._id}`}
                        className="font-semibold text-indigo-700 hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
