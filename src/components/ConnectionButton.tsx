"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, UserCheck, UserPlus } from "lucide-react";
import type { ConnectionState } from "@/lib/format";
import { useAuth } from "./AuthContext";

interface ConnectionButtonProps {
  targetUserId: string;
  initialState?: ConnectionState;
  connectionId?: string;
  compact?: boolean;
  onStateChange?: (newState: ConnectionState) => void;
}

export default function ConnectionButton({
  targetUserId,
  initialState = "none",
  connectionId: initialConnId,
  compact = false,
  onStateChange,
}: ConnectionButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<ConnectionState>(initialState);
  const [connectionId, setConnectionId] = useState<string | undefined>(
    initialConnId
  );
  const [busy, setBusy] = useState(false);

  if (state === "self" || user?._id === targetUserId) {
    return null;
  }

  const handleConnect = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push("/login");
      return;
    }

    if (busy) return;
    setBusy(true);

    try {
      if (state === "none") {
        const res = await fetch("/api/connections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipientId: targetUserId }),
        });
        if (res.ok) {
          const data = await res.json();
          const next = (data.state as ConnectionState) || "pending_sent";
          setState(next);
          if (data.connection?._id) setConnectionId(data.connection._id);
          onStateChange?.(next);
        }
      } else if (state === "pending_received" && connectionId) {
        const res = await fetch(`/api/connections/${connectionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "accept" }),
        });
        if (res.ok) {
          setState("connected");
          onStateChange?.("connected");
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const basePad = compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-xs";

  if (state === "connected") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 font-semibold text-emerald-700 ${basePad}`}
      >
        <UserCheck className="h-3.5 w-3.5" />
        Connected
      </span>
    );
  }

  if (state === "pending_sent") {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 font-semibold text-slate-600 ${basePad}`}
      >
        <Clock className="h-3.5 w-3.5" />
        Pending
      </span>
    );
  }

  if (state === "pending_received") {
    return (
      <button
        onClick={handleConnect}
        disabled={busy}
        className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-700 font-semibold text-white hover:bg-indigo-800 transition disabled:opacity-60 ${basePad}`}
      >
        <Check className="h-3.5 w-3.5" />
        {busy ? "Accepting..." : "Accept"}
      </button>
    );
  }

  return (
    <button
      onClick={handleConnect}
      disabled={busy}
      className={`inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 font-semibold text-indigo-700 hover:bg-indigo-700 hover:text-white transition disabled:opacity-60 ${basePad}`}
    >
      <UserPlus className="h-3.5 w-3.5" />
      {busy ? "Sending..." : "Connect"}
    </button>
  );
}
