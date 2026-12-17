"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch, getStoredToken, setStoredToken } from "@/lib/api";
import { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<UserProfile | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrateJwtFromSession = useCallback(async () => {
    try {
      const tokenRes = await authClient.token();
      const jwt = (tokenRes as { data?: { token?: string } })?.data?.token;
      if (jwt) {
        setStoredToken(jwt);
        return jwt;
      }
    } catch {
      // Ignore if session cookie is absent
    }
    return null;
  }, []);

  const refreshUser = useCallback(async (): Promise<UserProfile | null> => {
    try {
      let token = getStoredToken();
      if (!token) {
        token = await hydrateJwtFromSession();
      }

      const res = await apiFetch<{ success: boolean; user: UserProfile }>(
        "/api/me"
      );
      if (res?.success && res.user) {
        setUser(res.user);
        return res.user;
      }
    } catch {
      // Retry once by pulling a fresh JWT from BetterAuth session cookie
      const freshToken = await hydrateJwtFromSession();
      if (freshToken) {
        try {
          const retry = await apiFetch<{ success: boolean; user: UserProfile }>(
            "/api/me"
          );
          if (retry?.success && retry.user) {
            setUser(retry.user);
            return retry.user;
          }
        } catch {
          // Clear stale token below
        }
      }
      setStoredToken(null);
      setUser(null);
    }
    return null;
  }, [hydrateJwtFromSession]);

  useEffect(() => {
    let active = true;
    (async () => {
      await refreshUser();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } catch {
      // Continue cleanup even if network fails
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}