"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Briefcase,
  Building2,
  Calendar,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { INSTITUTE_INFO } from "@/lib/constants";
import { useAuth } from "./AuthContext";
import Avatar from "./Avatar";
import InstituteInfoModal from "./InstituteInfoModal";

interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, counts, logout, refreshUser } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const navItems = [
    { href: "/", label: "Feed", icon: Home },
    { href: "/directory", label: "Directory", icon: Users },
    { href: "/mentorship", label: "Mentorship", icon: GraduationCap },
    { href: "/jobs", label: "Jobs", icon: Briefcase },
    { href: "/events", label: "Events", icon: Calendar },
    { href: "/community", label: "Community", icon: UsersRound },
  ];

  const handleToggleNotifs = async () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && user) {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
      await fetch("/api/notifications", { method: "PATCH" });
      refreshUser();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-900 via-indigo-700 to-purple-800 text-white shadow-sm group-hover:scale-105 transition">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-bold tracking-tight text-slate-900">
                  {INSTITUTE_INFO.platformName}
                </span>
                <span className="block text-[11px] font-medium text-indigo-700">
                  {INSTITUTE_INFO.shortName} • Code {INSTITUTE_INFO.instituteCode}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setInfoOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 transition"
              title="SSBES ITM Official Information"
            >
              <Building2 className="h-3.5 w-3.5" />
              Institute Info
            </button>

            {user ? (
              <>
                <Link
                  href="/connections"
                  className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition"
                  title="Connections"
                >
                  <UserCheck className="h-5 w-5" />
                  {counts.pendingConnections > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                      {counts.pendingConnections}
                    </span>
                  )}
                </Link>

                <Link
                  href="/messages"
                  className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition"
                  title="Messages"
                >
                  <MessageSquare className="h-5 w-5" />
                  {counts.unreadMessages > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {counts.unreadMessages}
                    </span>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={handleToggleNotifs}
                    className="relative rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-indigo-700 transition"
                    title="Notifications"
                  >
                    <Bell className="h-5 w-5" />
                    {counts.unreadNotifications > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">
                        {counts.unreadNotifications}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-gray-100 bg-white shadow-xl p-3 z-50">
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                        <span className="text-xs font-bold text-slate-800">
                          Notifications
                        </span>
                        <button
                          onClick={() => setNotifOpen(false)}
                          className="text-xs text-slate-400 hover:text-slate-600"
                        >
                          Close
                        </button>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-slate-500">
                          No notifications yet.
                        </p>
                      ) : (
                        <div className="max-h-72 overflow-y-auto space-y-1.5">
                          {notifications.map((n) => (
                            <Link
                              key={n._id}
                              href={n.link || "/"}
                              onClick={() => setNotifOpen(false)}
                              className="block rounded-xl p-2 hover:bg-slate-50 transition"
                            >
                              <p className="text-xs font-semibold text-slate-800">
                                {n.title}
                              </p>
                              <p className="text-[11px] text-slate-500 line-clamp-2">
                                {n.message}
                              </p>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <Link
                  href="/dashboard"
                  className="hidden md:inline-flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/40 transition"
                >
                  <Avatar src={user.avatar} name={user.name} size="xs" />
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </Link>

                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="hidden md:inline-flex items-center gap-1 rounded-xl bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}

                <button
                  onClick={logout}
                  className="hidden md:inline-flex rounded-xl p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl bg-gradient-to-r from-indigo-700 to-purple-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
                >
                  Join Network
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden rounded-xl p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={() => {
                setMobileOpen(false);
                setInfoOpen(true);
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
            >
              <Building2 className="h-4 w-4" />
              SSBES ITM Institute Info
            </button>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-50"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-gray-200 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-indigo-700 py-2 text-center text-sm font-semibold text-white"
                >
                  Join Network
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <InstituteInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </>
  );
}
