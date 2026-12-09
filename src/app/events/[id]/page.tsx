"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  MapPin,
  Users,
  Video,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/components/AuthContext";

interface EventDetail {
  _id: string;
  title: string;
  description: string;
  eventType: string;
  category: string;
  date: string;
  location: string;
  meetingLink?: string;
  bannerUrl?: string;
  capacity: number;
  attendeesCount: number;
  isRegistered: boolean;
  organizerId?: {
    _id: string;
    name: string;
    avatar?: string;
    program?: string;
    batch?: string;
  };
}

interface Attendee {
  _id: string;
  name: string;
  avatar?: string;
  role: string;
  program?: string;
  batch?: string;
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user } = useAuth();
  const router = useRouter();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/${id}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setEvent(data.event);
        setAttendees(data.attendees || []);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/events/${id}`, { cache: "no-store" });
        if (active && res.ok) {
          const data = await res.json();
          setEvent(data.event);
          setAttendees(data.attendees || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  const handleRsvp = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/events/${id}/rsvp`, { method: "POST" });
    if (res.ok) {
      loadEvent();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Loading event...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="text-sm font-bold text-slate-800">Event not found</p>
        <Link
          href="/events"
          className="rounded-xl bg-indigo-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Events
        </Link>

        <div className="rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          {event.bannerUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.bannerUrl}
              alt={event.title}
              className="h-56 w-full object-cover"
            />
          ) : (
            <div className="h-36 bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 p-6 flex items-end justify-between text-white">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                {event.category} • {event.eventType}
              </span>
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {event.title}
                </h1>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-indigo-600" />
                    {new Date(event.date).toLocaleString("en-IN", {
                      dateStyle: "full",
                      timeStyle: "short",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-indigo-600" />
                    {event.location}
                  </span>
                </div>
              </div>

              <button
                onClick={handleRsvp}
                className={`rounded-2xl px-6 py-3 text-xs font-bold transition shrink-0 ${
                  event.isRegistered
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-gradient-to-r from-indigo-700 to-purple-700 text-white shadow-sm hover:opacity-95"
                }`}
              >
                {event.isRegistered ? "Registered (Cancel RSVP)" : "1-Click RSVP"}
              </button>
            </div>

            {event.meetingLink && (
              <a
                href={event.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                <Video className="h-4 w-4" />
                Virtual Meeting Link
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <p className="whitespace-pre-line text-sm text-slate-700 leading-relaxed">
              {event.description}
            </p>

            <div className="border-t border-gray-100 pt-4 flex items-center justify-between text-xs text-slate-600">
              <span>
                Capacity:{" "}
                <strong>
                  {event.attendeesCount} / {event.capacity}
                </strong>{" "}
                registered
              </span>
              {event.organizerId && (
                <Link
                  href={`/profile/${event.organizerId._id}`}
                  className="font-semibold text-indigo-700 hover:underline"
                >
                  Organized by {event.organizerId.name}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Attendees */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-600" />
            Registered Attendees ({attendees.length})
          </h2>
          {attendees.length === 0 ? (
            <p className="text-xs text-slate-500">
              Be the first to RSVP for this event!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {attendees.map((att) => (
                <Link
                  key={att._id}
                  href={`/profile/${att._id}`}
                  className="flex items-center gap-2.5 rounded-2xl bg-slate-50 p-3 hover:bg-indigo-50/70 transition"
                >
                  <Avatar src={att.avatar} name={att.name} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {att.name}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {att.program || att.role}
                      {att.batch ? ` • ${att.batch}` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
