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

const TOKEN_REFRESH_BUFFER_MS = 60_000; // 1 minute before expiry

function parseJwtExpiryMs(token: string): number {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return Date.now() + 5 * 60_000;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64)) as { exp?: number };
    if (typeof json.exp === "number" && Number.isFinite(json.exp)) {
      return json.exp * 1000;
    }
  } catch {
    // Fallback to default 5 min TTL
  }
  return Date.now() + 5 * 60_000;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const tokenCacheRef = useRef<{ token: string; expiresAt: number } | null>(
    null
  );
  const inflightTokenPromiseRef = useRef<Promise<string | null> | null>(null);
  const hasSessionRef = useRef<boolean | null>(null);
  const inflightSessionPromiseRef = useRef<Promise<UserProfile | null> | null>(
    null
  );

  const getToken = useCallback(async (): Promise<string | null> => {
    const cached = tokenCacheRef.current;
    if (cached && cached.expiresAt > Date.now() + TOKEN_REFRESH_BUFFER_MS) {
      return cached.token;
    }

    // Wait for initial session check if it is still resolving
    if (hasSessionRef.current === null && inflightSessionPromiseRef.current) {
      await inflightSessionPromiseRef.current;
    }

    // Never call /api/auth/token when there is no active session
    if (hasSessionRef.current !== true) {
      return null;
    }

    if (inflightTokenPromiseRef.current) {
      return inflightTokenPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const res = await authClient.token();
        const token = res?.data?.token ?? null;
        if (token) {
          tokenCacheRef.current = {
            token,
            expiresAt: parseJwtExpiryMs(token),
          };
        }
        return token;
      } catch {
        return null;
      } finally {
        inflightTokenPromiseRef.current = null;
      }
    })();

    inflightTokenPromiseRef.current = promise;
    return promise;
  }, []);

  const refreshSession = useCallback(async (): Promise<UserProfile | null> => {
    if (inflightSessionPromiseRef.current) {
      return inflightSessionPromiseRef.current;
    }

    const promise = (async () => {
      try {
        const sessionRes = await authClient.getSession();
        const sessionUser = sessionRes?.data?.user;

        if (!sessionUser) {
          hasSessionRef.current = false;
          tokenCacheRef.current = null;
          inflightTokenPromiseRef.current = null;
          setUser(null);
          return null;
        }

        hasSessionRef.current = true;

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
        hasSessionRef.current = false;
        tokenCacheRef.current = null;
        inflightTokenPromiseRef.current = null;
        setUser(null);
        return null;
      } finally {
        inflightSessionPromiseRef.current = null;
        setIsLoading(false);
      }
    })();

    inflightSessionPromiseRef.current = promise;
    return promise;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      hasSessionRef.current = false;
      tokenCacheRef.current = null;
      inflightTokenPromiseRef.current = null;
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
