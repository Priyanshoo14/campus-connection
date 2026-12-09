"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Filter,
  GraduationCap,
  MapPin,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { ACADEMIC_PROGRAMS } from "@/lib/constants";
import type { ConnectionState } from "@/lib/format";
import Avatar from "@/components/Avatar";
import ConnectionButton from "@/components/ConnectionButton";

interface DirectoryMember {
  _id: string;
  name: string;
  avatar?: string;
  role: string;
  program?: string;
  batch?: string;
  profile?: {
    headline?: string;
    company?: string;
    jobTitle?: string;
    city?: string;
    skills?: string[];
    isMentor?: boolean;
  } | null;
  connectionStatus?: { state: ConnectionState; connectionId?: string };
}

function DirectoryContent() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<DirectoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [program, setProgram] = useState(searchParams.get("program") || "");
  const [batch, setBatch] = useState(searchParams.get("batch") || "");
  const [role, setRole] = useState(searchParams.get("role") || "");
  const [company, setCompany] = useState(searchParams.get("company") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");

  const [filterOptions, setFilterOptions] = useState<{
    companies: string[];
    cities: string[];
    batches: string[];
  }>({ companies: [], cities: [], batches: [] });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("limit", "12");
        if (q.trim()) params.set("q", q.trim());
        if (program) params.set("program", program);
        if (batch) params.set("batch", batch);
        if (role) params.set("role", role);
        if (company) params.set("company", company);
        if (city) params.set("city", city);

        const res = await fetch(`/api/directory?${params.toString()}`, {
          cache: "no-store",
        });
        if (active && res.ok) {
          const data = await res.json();
          setItems(data.items || []);
          setTotal(data.pagination?.total || 0);
          setTotalPages(data.pagination?.totalPages || 1);
          if (data.filters) {
            setFilterOptions(data.filters);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [page, q, program, batch, role, company, city]);

  const clearFilters = () => {
    setQ("");
    setProgram("");
    setBatch("");
    setRole("");
    setCompany("");
    setCity("");
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-14">
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white py-10 px-4">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 mb-2">
                <Users className="h-3.5 w-3.5" />
                Verified Campus Network • SSBES ITM Nanded
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold">
                Alumni & Student Directory
              </h1>
              <p className="text-sm text-indigo-100 mt-1">
                Search verified graduates, current students, and faculty across
                batches and global companies.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-xs font-semibold">
              {total} Verified Members
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-5">
        {/* Search & Filter Bar */}
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, skill, company, job title, or city..."
                className="w-full rounded-2xl border border-gray-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
            {(q || program || batch || role || company || city) && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <X className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={program}
              onChange={(e) => {
                setProgram(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Programs</option>
              {ACADEMIC_PROGRAMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={batch}
              onChange={(e) => {
                setBatch(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Batches</option>
              {filterOptions.batches.map((b) => (
                <option key={b} value={b}>
                  Batch {b}
                </option>
              ))}
            </select>

            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Roles</option>
              <option value="alumni">Alumni</option>
              <option value="student">Student</option>
              <option value="faculty">Faculty</option>
            </select>

            <select
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Companies</option>
              {filterOptions.companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">All Cities</option>
              {filterOptions.cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Directory Grid */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-3xl border border-gray-100 bg-white p-5"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-gray-100 bg-white p-12 text-center">
            <Filter className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
            <p className="text-sm font-bold text-slate-800">
              No matching members found
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Try adjusting your search keywords or clearing filters.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map((member) => (
              <div
                key={member._id}
                className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/profile/${member._id}`}>
                      <Avatar
                        src={member.avatar}
                        name={member.name}
                        size="lg"
                      />
                    </Link>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                      {member.role}
                    </span>
                  </div>

                  <div className="mt-3">
                    <Link
                      href={`/profile/${member._id}`}
                      className="block text-sm font-bold text-slate-900 hover:text-indigo-700 truncate"
                    >
                      {member.name}
                    </Link>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5 min-h-[32px]">
                      {member.profile?.headline ||
                        (member.profile?.jobTitle && member.profile?.company
                          ? `${member.profile.jobTitle} at ${member.profile.company}`
                          : member.program || "SSBES ITM Member")}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                    {member.program && (
                      <p className="flex items-center gap-1.5 truncate">
                        <GraduationCap className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                        <span className="truncate">
                          {member.program}
                          {member.batch ? ` (${member.batch})` : ""}
                        </span>
                      </p>
                    )}
                    {member.profile?.company && (
                      <p className="flex items-center gap-1.5 truncate">
                        <Briefcase className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                        <span className="truncate">
                          {member.profile.company}
                        </span>
                      </p>
                    )}
                    {member.profile?.city && (
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                        <span className="truncate">{member.profile.city}</span>
                      </p>
                    )}
                  </div>

                  {member.profile?.isMentor && (
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-100 px-2.5 py-0.5 text-[10px] font-bold text-purple-700">
                      <Sparkles className="h-3 w-3" />
                      Verified Mentor
                    </span>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/profile/${member._id}`}
                    className="text-xs font-semibold text-slate-600 hover:text-indigo-700"
                  >
                    View Profile
                  </Link>
                  <ConnectionButton
                    targetUserId={member._id}
                    initialState={member.connectionStatus?.state || "none"}
                    connectionId={member.connectionStatus?.connectionId}
                    compact
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-xs font-semibold text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading directory...
        </div>
      }
    >
      <DirectoryContent />
    </Suspense>
  );
}
