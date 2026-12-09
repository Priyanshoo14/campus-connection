"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Clock,
  MessageSquare,
  UserCheck,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/components/AuthContext";

interface ConnectionEntry {
  _id: string;
  status: string;
  message?: string;
  createdAt: string;
  user: {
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
    } | null;
  };
}

export default function ConnectionsPage() {
  const { refreshUser } = useAuth();
  const [accepted, setAccepted] = useState<ConnectionEntry[]>([]);
  const [incoming, setIncoming] = useState<ConnectionEntry[]>([]);
  const [outgoing, setOutgoing] = useState<ConnectionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"accepted" | "incoming" | "outgoing">(
    "incoming"
  );

  const loadConnections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/connections", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAccepted(data.accepted || []);
        setIncoming(data.incoming || []);
        setOutgoing(data.outgoing || []);
        if ((data.incoming || []).length === 0 && (data.accepted || []).length > 0) {
          setTab("accepted");
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/connections", { cache: "no-store" });
        if (active && res.ok) {
          const data = await res.json();
          setAccepted(data.accepted || []);
          setIncoming(data.incoming || []);
          setOutgoing(data.outgoing || []);
          if (
            (data.incoming || []).length === 0 &&
            (data.accepted || []).length > 0
          ) {
            setTab("accepted");
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleAction = async (
    connId: string,
    action: "accept" | "reject" | "remove"
  ) => {
    const res = await fetch(`/api/connections/${connId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      await loadConnections();
      refreshUser();
    }
  };

  const list =
    tab === "incoming" ? incoming : tab === "outgoing" ? outgoing : accepted;

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 p-6 sm:p-8 text-white">
          <h1 className="text-2xl font-extrabold flex items-center gap-2.5">
            <Users className="h-6 w-6" />
            My Network & Connections
          </h1>
          <p className="text-sm text-indigo-100 mt-1">
            Manage your SSBES ITM alumni, student, and faculty connections.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("accepted")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === "accepted"
                ? "bg-indigo-700 text-white"
                : "bg-white border border-gray-200 text-slate-700 hover:bg-indigo-50"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Connected ({accepted.length})
          </button>
          <button
            onClick={() => setTab("incoming")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === "incoming"
                ? "bg-indigo-700 text-white"
                : "bg-white border border-gray-200 text-slate-700 hover:bg-indigo-50"
            }`}
          >
            Pending Invites ({incoming.length})
          </button>
          <button
            onClick={() => setTab("outgoing")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === "outgoing"
                ? "bg-indigo-700 text-white"
                : "bg-white border border-gray-200 text-slate-700 hover:bg-indigo-50"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            Sent ({outgoing.length})
          </button>
        </div>

        {/* List */}
        {loading ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-10 text-center text-sm text-slate-500">
            Loading connections...
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center space-y-3">
            <p className="text-sm font-bold text-slate-800">
              No {tab === "accepted" ? "connections" : `${tab} requests`} yet
            </p>
            <Link
              href="/directory"
              className="inline-flex rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
            >
              Browse Alumni Directory
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Link href={`/profile/${entry.user._id}`}>
                    <Avatar
                      src={entry.user.avatar}
                      name={entry.user.name}
                      size="md"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={`/profile/${entry.user._id}`}
                      className="block text-sm font-bold text-slate-900 hover:text-indigo-700 truncate"
                    >
                      {entry.user.name}
                    </Link>
                    <p className="text-xs text-slate-500 truncate">
                      {entry.user.profile?.headline ||
                        entry.user.program ||
                        entry.user.role}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {entry.user.role.toUpperCase()}
                      {entry.user.batch ? ` • Batch ${entry.user.batch}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {tab === "incoming" && (
                    <>
                      <button
                        onClick={() => handleAction(entry._id, "accept")}
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleAction(entry._id, "reject")}
                        className="rounded-xl border border-gray-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        title="Decline"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {tab === "accepted" && (
                    <>
                      <Link
                        href={`/messages?with=${entry.user._id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        Message
                      </Link>
                      <button
                        onClick={() => handleAction(entry._id, "remove")}
                        className="rounded-xl border border-gray-200 p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Remove connection"
                      >
                        <UserMinus className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  {tab === "outgoing" && (
                    <button
                      onClick={() => handleAction(entry._id, "remove")}
                      className="rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
