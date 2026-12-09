"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, GraduationCap, Loader2, LogIn } from "lucide-react";
import { INSTITUTE_INFO } from "@/lib/constants";
import { useAuth } from "@/components/AuthContext";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
      } else {
        await refreshUser();
        if (data.user && !data.user.profileCompleted) {
          router.push("/complete-profile");
        } else {
          router.push(redirect);
        }
        router.refresh();
      }
    } catch {
      setError("Unable to reach server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50/50 py-12 px-4">
      <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 px-6 py-7 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-200 mb-2">
            <GraduationCap className="h-4 w-4" />
            {INSTITUTE_INFO.shortName} • Code {INSTITUTE_INFO.instituteCode}
          </div>
          <h1 className="text-2xl font-bold">Welcome Back</h1>
          <p className="text-xs text-indigo-100 mt-1">
            Sign in to {INSTITUTE_INFO.platformName} ({INSTITUTE_INFO.shortName},
            Nanded)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-700 to-purple-700 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <p className="text-center text-xs text-slate-600">
            New to {INSTITUTE_INFO.shortName} AlumniConnect?{" "}
            <Link
              href="/signup"
              className="font-bold text-indigo-700 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading sign in...
        </div>
      }
    >
      <LoginFormInner />
    </Suspense>
  );
}
