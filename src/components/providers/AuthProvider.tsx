"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch, setAuthTokenGetter } from "@/services/api";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  refreshSession: () => Promise<UserProfile | null>;
  getToken: () => Promise<string | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const tokenCacheRef = useRef<{ token: string; expiresAt: number } | null>(
    null
  );

  const getToken = useCallback(async (): Promise<string | null> => {
    const cached = tokenCacheRef.current;
    if (cached && cached.expiresAt > Date.now() + 30_000) {
      return cached.token;
    }

    try {
      const res = await authClient.token();
      const token = res?.data?.token ?? null;
      if (token) {
        tokenCacheRef.current = {
          token,
          expiresAt: Date.now() + 5 * 60_000,
        };
      }
      return token;
    } catch {
      return null;
    }
  }, []);

  const refreshSession = useCallback(async (): Promise<UserProfile | null> => {
    try {
      const sessionRes = await authClient.getSession();
      const sessionUser = sessionRes?.data?.user;

      if (!sessionUser) {
        tokenCacheRef.current = null;
        setUser(null);
        return null;
      }

      // Fetch fresh user profile from backend (role, sellerStatus, isBanned, wishlist)
      try {
        const profileRes = await apiFetch<UserProfile>("/users/me", {
          auth: true,
        });
        if (profileRes.data) {
          setUser(profileRes.data);
          return profileRes.data;
        }
      } catch {
        // Fallback to session user fields if /users/me is momentarily unreachable
      }

      const raw = sessionUser as Record<string, unknown>;
      const fallbackUser: UserProfile = {
        id: sessionUser.id,
        name: sessionUser.name,
        email: sessionUser.email,
        image: sessionUser.image ?? null,
        profileImage:
          typeof raw.profileImage === "string"
            ? raw.profileImage
            : (sessionUser.image ?? undefined),
        role:
          raw.role === "admin" || raw.role === "seller" || raw.role === "user"
            ? raw.role
            : "user",
        sellerStatus:
          raw.sellerStatus === "pending" ||
          raw.sellerStatus === "approved" ||
          raw.sellerStatus === "rejected"
            ? raw.sellerStatus
            : null,
        isBanned: Boolean(raw.isBanned),
      };
      setUser(fallbackUser);
      return fallbackUser;
    } catch {
      tokenCacheRef.current = null;
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      tokenCacheRef.current = null;
      setUser(null);
    }
  }, []);

  useEffect(() => {
    setAuthTokenGetter(getToken);
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, refreshSession, getToken, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
