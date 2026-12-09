"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Send, Users } from "lucide-react";
import Avatar from "@/components/Avatar";
import PostCard, { type PostItem } from "@/components/PostCard";
import { useAuth } from "@/components/AuthContext";

interface GroupDetail {
  _id: string;
  name: string;
  description: string;
  category: string;
  program?: string;
  batch?: string;
  city?: string;
  membersCount: number;
  isMember: boolean;
}

interface MemberItem {
  _id: string;
  name: string;
  avatar?: string;
  role: string;
  program?: string;
  batch?: string;
}

export default function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();

  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [postContent, setPostContent] = useState("");
  const [posting, setPosting] = useState(false);

  const loadGroup = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/groups/${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setGroup(data.group);
        setMembers(data.members || []);
        setPosts(data.posts || []);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/groups/${id}`, { cache: "no-store" });
        if (active && res.ok) {
          const data = await res.json();
          setGroup(data.group);
          setMembers(data.members || []);
          setPosts(data.posts || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleJoinToggle = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/groups/${id}/join`, { method: "POST" });
    if (res.ok) {
      loadGroup();
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!postContent.trim() || posting) return;
    setPosting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: postContent.trim(),
          category: "update",
          groupId: group?._id,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPosts((prev) => [data.post, ...prev]);
        setPostContent("");
      }
    } finally {
      setPosting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading circle...
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="text-sm font-bold text-slate-800">Circle not found</p>
        <Link
          href="/community"
          className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Community
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Community Circles
        </Link>

        <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {group.category} Circle • {group.membersCount} Members
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{group.name}</h1>
            <p className="text-sm text-indigo-100 max-w-2xl">
              {group.description}
            </p>
          </div>

          <button
            onClick={handleJoinToggle}
            className={`rounded-2xl px-5 py-2.5 text-xs font-bold transition shrink-0 ${
              group.isMember
                ? "bg-emerald-500/20 border border-emerald-300 text-white"
                : "bg-white text-indigo-900 hover:bg-indigo-50"
            }`}
          >
            {group.isMember ? "Member ✓ (Leave)" : "Join Circle"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Group Feed */}
          <div className="lg:col-span-8 space-y-5">
            <form
              onSubmit={handleCreatePost}
              className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-3"
            >
              <textarea
                rows={3}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                placeholder={`Post an update to ${group.name}...`}
                className="w-full rounded-2xl border border-gray-200 bg-slate-50/70 p-3 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={posting || !postContent.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50"
                >
                  {posting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Post in Circle
                </button>
              </div>
            </form>

            {posts.length === 0 ? (
              <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center text-xs text-slate-500">
                No discussions in this circle yet. Start the first thread!
              </div>
            ) : (
              posts.map((p) => (
                <PostCard
                  key={p._id}
                  post={p}
                  onDeleted={(pid) =>
                    setPosts((prev) => prev.filter((item) => item._id !== pid))
                  }
                />
              ))
            )}
          </div>

          {/* Members List */}
          <aside className="lg:col-span-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-indigo-600" />
              Circle Members ({members.length})
            </h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {members.map((m) => (
                <Link
                  key={m._id}
                  href={`/profile/${m._id}`}
                  className="flex items-center gap-2.5 rounded-2xl bg-slate-50 p-2.5 hover:bg-indigo-50/70 transition"
                >
                  <Avatar src={m.avatar} name={m.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {m.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {m.program || m.role}
                      {m.batch ? ` • ${m.batch}` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
