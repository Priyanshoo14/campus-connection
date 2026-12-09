"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import { useAuth } from "@/components/AuthContext";
import Avatar from "@/components/Avatar";

interface PartnerUser {
  _id: string;
  name: string;
  avatar?: string;
  role: string;
  program?: string;
  batch?: string;
  profile?: {
    headline?: string;
    company?: string;
  } | null;
}

interface ConversationItem {
  user: PartnerUser;
  lastMessage: {
    content: string;
    createdAt: string;
    senderId: string;
  } | null;
  unreadCount: number;
}

interface DirectMessage {
  _id: string;
  senderId: string;
  recipientId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

function MessagesContent() {
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const initialWith = searchParams.get("with");

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<string | null>(
    initialWith
  );
  const [activePartner, setActivePartner] = useState<PartnerUser | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/messages", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const convos: ConversationItem[] = data.conversations || [];
        setConversations(convos);
        if (!activePartnerId && convos.length > 0) {
          setActivePartnerId(convos[0].user._id);
        }
      }
    } finally {
      setLoadingConvos(false);
    }
  }, [activePartnerId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/messages", { cache: "no-store" });
        if (active && res.ok) {
          const data = await res.json();
          const convos: ConversationItem[] = data.conversations || [];
          setConversations(convos);
          setActivePartnerId((prev) =>
            prev || (convos.length > 0 ? convos[0].user._id : null)
          );
        }
      } finally {
        if (active) setLoadingConvos(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activePartnerId) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch(
          `/api/messages?with=${encodeURIComponent(activePartnerId)}`,
          { cache: "no-store" }
        );
        if (active && res.ok) {
          const data = await res.json();
          setActivePartner(data.partner || null);
          setMessages(data.messages || []);
          refreshUser();
          setConversations((prev) =>
            prev.map((c) =>
              c.user._id === activePartnerId ? { ...c, unreadCount: 0 } : c
            )
          );
        }
      } finally {
        if (active) setLoadingThread(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activePartnerId, refreshUser]);

  // Real-time SSE stream for active thread
  useEffect(() => {
    if (!activePartnerId) return;
    const evtSource = new EventSource(
      `/api/messages/stream?with=${encodeURIComponent(activePartnerId)}`
    );
    evtSource.addEventListener("messages", (event) => {
      try {
        const data = JSON.parse((event as MessageEvent).data);
        const incoming: DirectMessage[] = data.messages || [];
        if (incoming.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m._id));
            const merged = [...prev];
            for (const m of incoming) {
              if (!existingIds.has(m._id)) merged.push(m);
            }
            return merged;
          });
          refreshUser();
        }
      } catch {
        // ignore
      }
    });
    return () => evtSource.close();
  }, [activePartnerId, refreshUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePartnerId || !draft.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientId: activePartnerId,
          content: draft.trim(),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setDraft("");
        loadConversations();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl h-[78vh] rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Conversations Pane */}
        <aside className="md:col-span-4 border-r border-gray-100 flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-indigo-700" />
              Messages
            </h1>
            <Link
              href="/connections"
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              Connections
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {loadingConvos ? (
              <p className="p-4 text-xs text-slate-500">
                Loading conversations...
              </p>
            ) : conversations.length === 0 && !activePartner ? (
              <div className="p-6 text-center space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  No conversations yet
                </p>
                <p className="text-[11px] text-slate-500">
                  Connect with alumni or students in the directory to start
                  messaging.
                </p>
                <Link
                  href="/directory"
                  className="inline-flex rounded-xl bg-indigo-700 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  Find Members
                </Link>
              </div>
            ) : (
              conversations.map((c) => {
                const isSelected = activePartnerId === c.user._id;
                return (
                  <button
                    key={c.user._id}
                    onClick={() => setActivePartnerId(c.user._id)}
                    className={`w-full flex items-center gap-3 rounded-2xl p-3 text-left transition ${
                      isSelected
                        ? "bg-indigo-50 border border-indigo-100"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <Avatar
                      src={c.user.avatar}
                      name={c.user.name}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {c.user.name}
                        </span>
                        {c.unreadCount > 0 && (
                          <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {c.lastMessage?.content ||
                          c.user.profile?.headline ||
                          "Start a conversation"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Active Chat Pane */}
        <section className="md:col-span-8 flex flex-col h-full overflow-hidden bg-slate-50/40">
          {activePartner ? (
            <>
              <div className="bg-white border-b border-gray-100 px-5 py-3.5 flex items-center justify-between">
                <Link
                  href={`/profile/${activePartner._id}`}
                  className="flex items-center gap-3 min-w-0"
                >
                  <Avatar
                    src={activePartner.avatar}
                    name={activePartner.name}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {activePartner.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {activePartner.profile?.headline ||
                        activePartner.program ||
                        activePartner.role}
                    </p>
                  </div>
                </Link>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Live Stream
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {loadingThread ? (
                  <div className="flex items-center justify-center py-10 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-10">
                    Say hello to {activePartner.name}!
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.senderId === user?._id;
                    return (
                      <div
                        key={m._id}
                        className={`flex ${
                          isMine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                            isMine
                              ? "bg-indigo-700 text-white rounded-br-sm"
                              : "bg-white border border-gray-100 text-slate-800 rounded-bl-sm"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">
                            {m.content}
                          </p>
                          <p
                            className={`text-[10px] mt-1 ${
                              isMine ? "text-indigo-200" : "text-slate-400"
                            }`}
                          >
                            {formatRelativeTime(m.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="bg-white border-t border-gray-100 p-3.5 flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activePartner.name}...`}
                  className="flex-1 rounded-2xl border border-gray-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-50 transition"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <MessageSquare className="h-10 w-10 text-indigo-300 mb-3" />
              <p className="text-sm font-bold text-slate-800">
                Select a conversation
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Choose a connection from the left panel or message any member
                from their profile page.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading messages...
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
