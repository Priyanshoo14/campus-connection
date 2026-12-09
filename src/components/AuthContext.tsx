"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { UserRole, UserStatus } from "@/lib/constants";

export interface UserProfileData {
  _id?: string;
  userId?: string;
  headline?: string;
  company?: string;
  jobTitle?: string;
  city?: string;
  bio?: string;
  skills?: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  isMentor?: boolean;
  mentorTopics?: string[];
  mentorAvailability?: string;
  mentorBio?: string;
  experienceYears?: number;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  avatar?: string;
  program?: string;
  batch?: string;
  profileCompleted?: boolean;
  profile?: UserProfileData | null;
}

export interface NavCounts {
  unreadMessages: number;
  unreadNotifications: number;
  pendingConnections: number;
}

interface AuthContextValue {
  user: AuthUser | null;
  counts: NavCounts;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  counts: { unreadMessages: 0, unreadNotifications: 0, pendingConnections: 0 },
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [counts, setCounts] = useState<NavCounts>({
    unreadMessages: 0,
    unreadNotifications: 0,
    pendingConnections: 0,
  });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data.user || null);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!active) return;
        if (!res.ok) {
          setUser(null);
          return;
        }
        const data = await res.json();
        if (!active) return;
        setUser(data.user || null);
        if (data.counts) {
          setCounts(data.counts);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Listen to SSE unread message stream when logged in
  useEffect(() => {
    if (!user?._id) return;
    const evtSource = new EventSource("/api/messages/stream");
    evtSource.addEventListener("unread", (event) => {
      try {
        const data = JSON.parse((event as MessageEvent).data);
        if (typeof data.unreadCount === "number") {
          setCounts((prev) => ({ ...prev, unreadMessages: data.unreadCount }));
        }
      } catch {
        // ignore parse error
      }
    });
    return () => {
      evtSource.close();
    };
  }, [user?._id]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCounts({
      unreadMessages: 0,
      unreadNotifications: 0,
      pendingConnections: 0,
    });
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, counts, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
