"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  Clock,
  ExternalLink,
  GraduationCap,
  Loader2,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { MENTOR_TOPICS } from "@/lib/constants";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/components/AuthContext";

interface MentorUser {
  _id: string;
  name: string;
  avatar?: string;
  program?: string;
  batch?: string;
  profile?: {
    headline?: string;
    company?: string;
    jobTitle?: string;
    city?: string;
    mentorTopics?: string[];
    mentorAvailability?: string;
    mentorBio?: string;
    experienceYears?: number;
  } | null;
}

interface MentorshipReqItem {
  _id: string;
  topic: string;
  message: string;
  preferredDate?: string;
  status: "pending" | "accepted" | "declined" | "completed";
  meetingLink?: string;
  scheduledAt?: string;
  mentorNotes?: string;
  createdAt: string;
  mentee?: MentorUser | null;
  mentor?: MentorUser | null;
}

export default function MentorshipPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"browse" | "requests">("browse");
  const [mentors, setMentors] = useState<MentorUser[]>([]);
  const [loadingMentors, setLoadingMentors] = useState(true);
  const [topicFilter, setTopicFilter] = useState("");
  const [q, setQ] = useState("");

  const [incoming, setIncoming] = useState<MentorshipReqItem[]>([]);
  const [outgoing, setOutgoing] = useState<MentorshipReqItem[]>([]);

  // Request modal
  const [selectedMentor, setSelectedMentor] = useState<MentorUser | null>(null);
  const [reqTopic, setReqTopic] = useState<string>(MENTOR_TOPICS[0]);
  const [reqDate, setReqDate] = useState("");
  const [reqMessage, setReqMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Mentor schedule modal
  const [acceptingReq, setAcceptingReq] = useState<MentorshipReqItem | null>(
    null
  );
  const [meetingLink, setMeetingLink] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [mentorNotes, setMentorNotes] = useState("");

  const loadRequests = useCallback(async () => {
    if (!user) return;
    const res = await fetch("/api/mentorship", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams();
        if (topicFilter) params.set("topic", topicFilter);
        if (q.trim()) params.set("q", q.trim());
        const res = await fetch(`/api/mentors?${params.toString()}`, {
          cache: "no-store",
        });
        if (active && res.ok) {
          const data = await res.json();
          setMentors(data.mentors || []);
        }
      } finally {
        if (active) setLoadingMentors(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [topicFilter, q]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const res = await fetch("/api/mentorship", { cache: "no-store" });
      if (active && res.ok) {
        const data = await res.json();
        setIncoming(data.incoming || []);
        setOutgoing(data.outgoing || []);
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }
    if (!selectedMentor || !reqMessage.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/mentorship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorId: selectedMentor._id,
          topic: reqTopic,
          preferredDate: reqDate,
          message: reqMessage.trim(),
        }),
      });
      if (res.ok) {
        setSelectedMentor(null);
        setReqMessage("");
        setReqDate("");
        await loadRequests();
        setTab("requests");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleMentorAction = async (
    reqId: string,
    status: "accepted" | "declined" | "completed"
  ) => {
    const res = await fetch(`/api/mentorship/${reqId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        meetingLink: status === "accepted" ? meetingLink : undefined,
        scheduledAt: status === "accepted" ? scheduledAt : undefined,
        mentorNotes: status === "accepted" ? mentorNotes : undefined,
      }),
    });
    if (res.ok) {
      setAcceptingReq(null);
      setMeetingLink("");
      setScheduledAt("");
      setMentorNotes("");
      loadRequests();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-14">
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white py-10 px-4">
        <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 mb-2">
              <GraduationCap className="h-3.5 w-3.5" />
              1:1 Alumni Mentorship • SSBES ITM Nanded
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Mentorship Portal
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Book 1-on-1 career guidance, mock interviews, and project reviews
              with verified alumni mentors.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTab("browse")}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
                tab === "browse"
                  ? "bg-white text-indigo-900"
                  : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              Browse Mentors
            </button>
            <button
              onClick={() => {
                if (!user) {
                  router.push("/login");
                  return;
                }
                setTab("requests");
              }}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
                tab === "requests"
                  ? "bg-white text-indigo-900"
                  : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              My Sessions ({incoming.length + outgoing.length})
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {tab === "browse" ? (
          <>
            {/* Search & Topics */}
            <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm space-y-4">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search mentors by name, company, skill, or topic..."
                  className="w-full rounded-2xl border border-gray-200 bg-slate-50/70 pl-10 pr-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTopicFilter("")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    topicFilter === ""
                      ? "bg-indigo-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-indigo-50"
                  }`}
                >
                  All Topics
                </button>
                {MENTOR_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => setTopicFilter(topic)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      topicFilter === topic
                        ? "bg-indigo-700 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50"
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {loadingMentors ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 animate-pulse rounded-3xl border border-gray-100 bg-white p-5"
                  />
                ))}
              </div>
            ) : mentors.length === 0 ? (
              <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center">
                <Sparkles className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
                <p className="text-sm font-bold text-slate-800">
                  No mentors match that filter yet
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {mentors.map((mentor) => (
                  <div
                    key={mentor._id}
                    className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <Link href={`/profile/${mentor._id}`}>
                          <Avatar
                            src={mentor.avatar}
                            name={mentor.name}
                            size="lg"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/profile/${mentor._id}`}
                            className="block text-sm font-bold text-slate-900 hover:text-indigo-700 truncate"
                          >
                            {mentor.name}
                          </Link>
                          <p className="text-xs text-slate-600 line-clamp-1">
                            {mentor.profile?.jobTitle}
                            {mentor.profile?.company
                              ? ` @ ${mentor.profile.company}`
                              : ""}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {mentor.program} • Batch {mentor.batch}
                          </p>
                        </div>
                      </div>

                      {mentor.profile?.mentorBio && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {mentor.profile.mentorBio}
                        </p>
                      )}

                      {mentor.profile?.mentorTopics &&
                        mentor.profile.mentorTopics.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {mentor.profile.mentorTopics.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-purple-50 px-2.5 py-0.5 text-[10px] font-semibold text-purple-700"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                      {mentor.profile?.mentorAvailability && (
                        <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-indigo-500" />
                          {mentor.profile.mentorAvailability}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <Link
                        href={`/profile/${mentor._id}`}
                        className="text-xs font-semibold text-slate-600 hover:text-indigo-700"
                      >
                        View Profile
                      </Link>
                      {user?._id !== mentor._id && (
                        <button
                          onClick={() => {
                            if (!user) {
                              router.push("/login");
                              return;
                            }
                            setSelectedMentor(mentor);
                            setReqTopic(
                              mentor.profile?.mentorTopics?.[0] ||
                                MENTOR_TOPICS[0]
                            );
                          }}
                          className="rounded-xl bg-gradient-to-r from-indigo-700 to-purple-700 px-4 py-2 text-xs font-bold text-white hover:opacity-95 transition"
                        >
                          Request 1:1 Session
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Incoming Requests (for Mentors) */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                Incoming Requests (You as Mentor)
              </h2>
              {incoming.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No incoming mentorship requests yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {incoming.map((req) => (
                    <div
                      key={req._id}
                      className="rounded-2xl border border-gray-100 bg-slate-50/70 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            src={req.mentee?.avatar}
                            name={req.mentee?.name || "Mentee"}
                            size="sm"
                          />
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {req.mentee?.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Topic: {req.topic}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            req.status === "accepted"
                              ? "bg-emerald-50 text-emerald-700"
                              : req.status === "declined"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700">{req.message}</p>
                      {req.preferredDate && (
                        <p className="text-[11px] text-slate-500">
                          Preferred Time: {req.preferredDate}
                        </p>
                      )}

                      {req.meetingLink && (
                        <a
                          href={req.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join Google Meet ({req.scheduledAt || "Scheduled"})
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}

                      {req.status === "pending" && (
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => {
                              setAcceptingReq(req);
                              setScheduledAt(req.preferredDate || "");
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept & Attach Meet Link
                          </button>
                          <button
                            onClick={() =>
                              handleMentorAction(req._id, "declined")
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <X className="h-3.5 w-3.5" />
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Outgoing Requests (as Mentee) */}
            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                My Mentorship Requests (As Mentee)
              </h2>
              {outgoing.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  You haven&apos;t requested any mentorship sessions yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {outgoing.map((req) => (
                    <div
                      key={req._id}
                      className="rounded-2xl border border-gray-100 bg-slate-50/70 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <Avatar
                            src={req.mentor?.avatar}
                            name={req.mentor?.name || "Mentor"}
                            size="sm"
                          />
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {req.mentor?.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {req.topic}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            req.status === "accepted"
                              ? "bg-emerald-50 text-emerald-700"
                              : req.status === "declined"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700">{req.message}</p>

                      {req.meetingLink && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                          <p className="text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            Scheduled: {req.scheduledAt || "Confirmed"}
                          </p>
                          <a
                            href={req.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline"
                          >
                            <Video className="h-3.5 w-3.5" />
                            {req.meetingLink}
                          </a>
                          {req.mentorNotes && (
                            <p className="text-[11px] text-slate-600">
                              Note: {req.mentorNotes}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Request Mentorship Modal */}
      {selectedMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setSelectedMentor(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleRequestSubmit}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Request 1:1 with {selectedMentor.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Topic
              </label>
              <select
                value={reqTopic}
                onChange={(e) => setReqTopic(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              >
                {MENTOR_TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Preferred Date & Time
              </label>
              <input
                type="text"
                value={reqDate}
                onChange={(e) => setReqDate(e.target.value)}
                placeholder="e.g., This Saturday, 6:00 PM IST"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                What would you like help with?
              </label>
              <textarea
                rows={3}
                required
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value)}
                placeholder="Share your background, goals, and specific questions..."
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-700 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Send Mentorship Request
            </button>
          </form>
        </div>
      )}

      {/* Accept & Attach Google Meet Modal */}
      {acceptingReq && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setAcceptingReq(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">
              Schedule Session with {acceptingReq.mentee?.name}
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Google Meet / Video Link
              </label>
              <input
                type="url"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/abc-defg-hij"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirmed Date & Time
              </label>
              <input
                type="text"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                placeholder="e.g., Saturday, 6:00 PM IST"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notes for Mentee (optional)
              </label>
              <textarea
                rows={2}
                value={mentorNotes}
                onChange={(e) => setMentorNotes(e.target.value)}
                placeholder="Please share your resume before the call."
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAcceptingReq(null)}
                className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleMentorAction(acceptingReq._id, "accepted")}
                className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-800"
              >
                Confirm & Send Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
