"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Loader2,
  MapPin,
  Plus,
  Users,
  Video,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import ImageUploadField from "@/components/ImageUploadField";

interface EventItem {
  _id: string;
  title: string;
  description: string;
  eventType: "In-Person" | "Virtual" | "Hybrid";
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
  };
}

export default function EventsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<"upcoming" | "past" | "all">(
    "upcoming"
  );
  const [eventType, setEventType] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newEventType, setNewEventType] = useState<
    "In-Person" | "Virtual" | "Hybrid"
  >("In-Person");
  const [category, setCategory] = useState("Campus Meet");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [capacity, setCapacity] = useState(120);
  const [creating, setCreating] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("filter", filterMode);
      if (eventType) params.set("eventType", eventType);

      const res = await fetch(`/api/events?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events || []);
      }
    } finally {
      setLoading(false);
    }
  }, [filterMode, eventType]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const params = new URLSearchParams();
        params.set("filter", filterMode);
        if (eventType) params.set("eventType", eventType);

        const res = await fetch(`/api/events?${params.toString()}`, {
          cache: "no-store",
        });
        if (active && res.ok) {
          const data = await res.json();
          setEvents(data.events || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [filterMode, eventType]);

  const handleRsvp = async (eventId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }
    const res = await fetch(`/api/events/${eventId}/rsvp`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setEvents((prev) =>
        prev.map((ev) =>
          ev._id === eventId
            ? {
                ...ev,
                isRegistered: data.isRegistered,
                attendeesCount: data.attendeesCount,
              }
            : ev
        )
      );
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          eventType: newEventType,
          category,
          date,
          location,
          meetingLink,
          bannerUrl,
          capacity,
        }),
      });
      if (res.ok) {
        setShowCreate(false);
        setTitle("");
        setDescription("");
        setDate("");
        setLocation("");
        setMeetingLink("");
        setBannerUrl("");
        loadEvents();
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
              <Calendar className="h-3.5 w-3.5" />
              SSBES ITM Campus & Global Reunions
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Campus Events & Reunions
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Register for alumni homecomings, tech talks, placement workshops,
              and chapter meetups.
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
            Host an Event
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {(["upcoming", "past", "all"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilterMode(mode)}
                className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${
                  filterMode === mode
                    ? "bg-indigo-700 text-white"
                    : "bg-white border border-gray-200 text-slate-600 hover:bg-indigo-50"
                }`}
              >
                {mode} Events
              </button>
            ))}
          </div>

          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="">All Formats</option>
            <option value="In-Person">In-Person</option>
            <option value="Virtual">Virtual</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-3xl border border-gray-100 bg-white p-5"
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white p-12 text-center">
            <Calendar className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
            <p className="text-sm font-bold text-slate-800">
              No events found for this filter
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((ev) => (
              <div
                key={ev._id}
                className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden hover:shadow-md transition"
              >
                <div>
                  {ev.bannerUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ev.bannerUrl}
                      alt={ev.title}
                      className="h-36 w-full object-cover"
                    />
                  ) : (
                    <div className="h-24 bg-gradient-to-r from-indigo-800 to-purple-800 p-4 flex items-end justify-between text-white">
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        {ev.category}
                      </span>
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                        {ev.eventType}
                      </span>
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <Link
                      href={`/events/${ev._id}`}
                      className="block text-base font-bold text-slate-900 hover:text-indigo-700"
                    >
                      {ev.title}
                    </Link>

                    <div className="space-y-1 text-xs text-slate-500">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                        {new Date(ev.date).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      <p className="flex items-center gap-1.5">
                        {ev.eventType === "Virtual" ? (
                          <Video className="h-3.5 w-3.5 text-indigo-600" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 text-indigo-600" />
                        )}
                        {ev.location}
                      </p>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {ev.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Users className="h-3.5 w-3.5" />
                    {ev.attendeesCount}/{ev.capacity}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/events/${ev._id}`}
                      className="text-xs font-semibold text-slate-600 hover:text-indigo-700"
                    >
                      Details
                    </Link>
                    <button
                      onClick={() => handleRsvp(ev._id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        ev.isRegistered
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-indigo-700 text-white hover:bg-indigo-800"
                      }`}
                    >
                      {ev.isRegistered ? "Going ✓" : "RSVP"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onClick={() => setShowCreate(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreate}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Create Campus Event / Reunion
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., SSBES ITM Annual Alumni Reunion 2027"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                >
                  <option value="Campus Meet">Campus Meet</option>
                  <option value="Reunion">Reunion</option>
                  <option value="Tech Talk">Tech Talk</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Career Fair">Career Fair</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Format
                </label>
                <select
                  value={newEventType}
                  onChange={(e) =>
                    setNewEventType(e.target.value as typeof newEventType)
                  }
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                >
                  <option value="In-Person">In-Person</option>
                  <option value="Virtual">Virtual</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Date & Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value) || 50)}
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Venue / Location
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="SSBES ITM Auditorium, VIP Road, Nanded"
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Meeting Link (for Virtual / Hybrid)
                </label>
                <input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Event Banner Image (optional)"
                  value={bannerUrl}
                  onChange={setBannerUrl}
                  folder="events"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share agenda, speakers, and highlights..."
                  className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-700 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Publish Event
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
