"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  Loader2,
  MapPin,
  Plus,
  Search,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { ACADEMIC_PROGRAMS } from "@/lib/constants";
import { useAuth } from "@/components/AuthContext";

interface GroupItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: "Batch" | "City" | "Department" | "Interest";
  program?: string;
  batch?: string;
  city?: string;
  membersCount: number;
  isMember: boolean;
}

export default function CommunityPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [newCategory, setNewCategory] = useState<
    "Batch" | "City" | "Department" | "Interest"
  >("Department");
  const [program, setProgram] = useState("");
  const [batch, setBatch] = useState("");
  const [city, setCity] = useState("");
  const [creating, setCreating] = useState(false);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category) params.set("category", category);
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/groups?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setGroups(data.groups || []);
      }
    } finally {
      setLoading(false);
    }
  }, [category, q]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (q.trim()) params.set("q", q.trim());
        const res = await fetch(`/api/groups?${params.toString()}`, {
          cache: "no-store",
        });
        if (active && res.ok) {
          const data = await res.json();
          setGroups(data.groups || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [category, q]);

  const handleJoin = async (groupId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/groups/${groupId}/join`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setGroups((prev) =>
        prev.map((g) =>
          g._id === groupId
            ? {
                ...g,
                isMember: data.isMember,
                membersCount: data.membersCount,
              }
            : g
        )
      );
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          category: newCategory,
          program,
          batch,
          city,
        }),
      });
      if (res.ok) {
        setShowCreate(false);
        setName("");
        setDescription("");
        setProgram("");
        setBatch("");
        setCity("");
        loadGroups();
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
              <UsersRound className="h-3.5 w-3.5" />
              SSBES ITM Chapters & Circles
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Community Groups
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Connect in batch-wise, city-wise, and department-wise alumni
              circles.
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
            Create Circle
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search groups, cities, batches..."
              className="w-full rounded-xl border border-gray-200 bg-slate-50/70 pl-10 pr-3 py-2 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["", "Department", "City", "Batch", "Interest"].map((cat) => (
              <button
                key={cat || "all"}
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? "bg-indigo-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-indigo-50"
                }`}
              >
                {cat || "All Circles"}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-3xl border border-gray-100 bg-white p-5"
              />
            ))}
          </div>
        ) : groups.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center">
            <Compass className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
            <p className="text-sm font-bold text-slate-800">
              No community circles found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((g) => (
              <div
                key={g._id}
                className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                      {g.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Users className="h-3.5 w-3.5" />
                      {g.membersCount}
                    </span>
                  </div>

                  <Link
                    href={`/community/groups/${g._id}`}
                    className="block text-base font-bold text-slate-900 hover:text-indigo-700"
                  >
                    {g.name}
                  </Link>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {g.description}
                  </p>

                  {g.city && (
                    <p className="flex items-center gap-1 text-[11px] text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                      {g.city}
                    </p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/community/groups/${g._id}`}
                    className="text-xs font-semibold text-indigo-700 hover:underline"
                  >
                    Open Feed →
                  </Link>
                  <button
                    onClick={() => handleJoin(g._id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      g.isMember
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-indigo-700 text-white hover:bg-indigo-800"
                    }`}
                  >
                    {g.isMember ? "Joined ✓" : "Join Circle"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setShowCreate(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Create Community Circle
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Circle Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Pune SSBES ITM Tech Chapter"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as typeof newCategory)
                }
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="Department">Department</option>
                <option value="City">City</option>
                <option value="Batch">Batch</option>
                <option value="Interest">Interest</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City (optional)
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Pune"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Batch (optional)
                </label>
                <input
                  type="text"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  placeholder="2020"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Program (optional)
              </label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="">Any Program</option>
                {ACADEMIC_PROGRAMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this circle about?"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-700 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Create Circle
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
