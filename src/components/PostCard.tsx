"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  Check,
  GraduationCap,
  Heart,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatRelativeTime, type ConnectionState } from "@/lib/format";
import { useAuth } from "./AuthContext";
import Avatar from "./Avatar";
import ConnectionButton from "./ConnectionButton";

export interface PostAuthor {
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
    isMentor?: boolean;
  } | null;
}

export interface PostItem {
  _id: string;
  content: string;
  imageUrl?: string;
  category: "update" | "mentors_corner" | "milestone" | "hiring_referral";
  likesCount: number;
  isLiked: boolean;
  commentsCount: number;
  isPinned?: boolean;
  createdAt: string;
  author: PostAuthor | null;
  connectionStatus?: { state: ConnectionState; connectionId?: string };
}

interface CommentItem {
  _id: string;
  content: string;
  createdAt: string;
  author: PostAuthor | null;
}

const CATEGORY_BADGES: Record<
  PostItem["category"],
  { label: string; classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  update: {
    label: "Campus Update",
    classes: "bg-slate-100 text-slate-700",
    icon: Sparkles,
  },
  mentors_corner: {
    label: "Mentors Corner",
    classes: "bg-purple-50 text-purple-700 border border-purple-100",
    icon: GraduationCap,
  },
  milestone: {
    label: "Milestone",
    classes: "bg-amber-50 text-amber-800 border border-amber-100",
    icon: Award,
  },
  hiring_referral: {
    label: "Hiring & Referral",
    classes: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    icon: Briefcase,
  },
};

export default function PostCard({
  post,
  onDeleted,
}: {
  post: PostItem;
  onDeleted?: (postId: string) => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [liked, setLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copied, setCopied] = useState(false);

  const badge = CATEGORY_BADGES[post.category] || CATEGORY_BADGES.update;
  const BadgeIcon = badge.icon;

  const handleLike = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const prevLiked = liked;
    const prevCount = likesCount;
    setLiked(!prevLiked);
    setLikesCount(prevLiked ? prevCount - 1 : prevCount + 1);

    const res = await fetch(`/api/posts/${post._id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setLiked(data.isLiked);
      setLikesCount(data.likesCount);
    } else {
      setLiked(prevLiked);
      setLikesCount(prevCount);
    }
  };

  const toggleComments = async () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    if (next && comments.length === 0) {
      setLoadingComments(true);
      try {
        const res = await fetch(`/api/posts/${post._id}/comments`);
        if (res.ok) {
          const data = await res.json();
          setComments(data.comments || []);
        }
      } finally {
        setLoadingComments(false);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);

    try {
      const res = await fetch(`/api/posts/${post._id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => [...prev, data.comment]);
        setCommentsCount(data.commentsCount);
        setCommentText("");
      }
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/?post=${post._id}`;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/posts/${post._id}`, { method: "DELETE" });
    if (res.ok) {
      onDeleted?.(post._id);
    }
  };

  const canDelete =
    user && (user._id === post.author?._id || user.role === "admin");

  return (
    <article className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {post.author ? (
            <Link href={`/profile/${post.author._id}`} className="shrink-0">
              <Avatar
                src={post.author.avatar}
                name={post.author.name}
                size="md"
              />
            </Link>
          ) : (
            <Avatar name="AlumniConnect" size="md" />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {post.author ? (
                <Link
                  href={`/profile/${post.author._id}`}
                  className="text-sm font-bold text-slate-900 hover:text-indigo-700 truncate"
                >
                  {post.author.name}
                </Link>
              ) : (
                <span className="text-sm font-bold text-slate-900">
                  SSBES ITM Member
                </span>
              )}
              {post.author?.role && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700">
                  {post.author.role}
                </span>
              )}
              {post.author?.batch && (
                <span className="text-xs text-slate-500">
                  • Class of {post.author.batch}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {post.author?.profile?.headline ||
                (post.author?.profile?.jobTitle && post.author?.profile?.company
                  ? `${post.author.profile.jobTitle} at ${post.author.profile.company}`
                  : post.author?.program || "SSBES ITM Nanded")}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {formatRelativeTime(post.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {post.author && (
            <ConnectionButton
              targetUserId={post.author._id}
              initialState={post.connectionStatus?.state || "none"}
              connectionId={post.connectionStatus?.connectionId}
              compact
            />
          )}
          {canDelete && (
            <button
              onClick={handleDelete}
              title="Delete post"
              className="rounded-full p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
        >
          <BadgeIcon className="h-3 w-3" />
          {badge.label}
        </span>
      </div>

      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">
        {post.content}
      </p>

      {post.imageUrl && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-gray-100 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.imageUrl}
            alt="Post attachment"
            className="max-h-96 w-full object-cover"
          />
        </div>
      )}

      {/* Action Bar */}
      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handleLike}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              liked
                ? "bg-rose-50 text-rose-600"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Heart className={`h-4 w-4 ${liked ? "fill-rose-600" : ""}`} />
            <span>{likesCount}</span>
            <span className="hidden sm:inline">Like</span>
          </button>

          <button
            onClick={toggleComments}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{commentsCount}</span>
            <span className="hidden sm:inline">Comments</span>
          </button>
        </div>

        <button
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              <span className="text-emerald-700">Copied link</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>

      {/* Expandable Comments Drawer */}
      {commentsOpen && (
        <div className="mt-3 border-t border-gray-100 pt-3 space-y-3">
          {loadingComments ? (
            <p className="text-xs text-slate-500">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-slate-500">
              No comments yet. Start the conversation!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {comments.map((c) => (
                <div
                  key={c._id}
                  className="flex items-start gap-2.5 rounded-2xl bg-slate-50 p-3"
                >
                  <Avatar
                    src={c.author?.avatar}
                    name={c.author?.name || "Member"}
                    size="xs"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {c.author?.name || "SSBES ITM Member"}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatRelativeTime(c.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                user ? "Write a thoughtful reply..." : "Sign in to comment..."
              }
              className="flex-1 rounded-xl border border-gray-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-50 transition"
            >
              <Send className="h-3.5 w-3.5" />
              Post
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
