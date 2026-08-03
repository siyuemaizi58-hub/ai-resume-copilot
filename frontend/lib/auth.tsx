"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { API_URL } from "./api";

// ---- Types ----
export interface UserBrief {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at: string;
  last_login_at: string | null;
}

interface Tokens {
  access_token: string;
  refresh_token: string;
}

interface AuthState {
  user: UserBrief | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshAuth: () => Promise<boolean>;
  getAccessToken: () => string | null;
}

// ---- Helpers ----
function getStoredTokens(): Tokens | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("auth_tokens");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStoredTokens(tokens: Tokens) {
  localStorage.setItem("auth_tokens", JSON.stringify(tokens));
}

function clearStoredTokens() {
  localStorage.removeItem("auth_tokens");
}

function parseJWT(token: string): { exp?: number } | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

// ---- Context ----
const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserBrief | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearAuth = useCallback(() => {
    clearStoredTokens();
    setUser(null);
  }, []);

  const getAccessToken = useCallback((): string | null => {
    const tokens = getStoredTokens();
    if (!tokens) return null;

    // Check expiry
    const payload = parseJWT(tokens.access_token);
    if (payload?.exp && payload.exp * 1000 < Date.now()) {
      return null; // expired — caller should refresh
    }
    return tokens.access_token;
  }, []);

  const refreshAuth = useCallback(async (): Promise<boolean> => {
    const tokens = getStoredTokens();
    if (!tokens?.refresh_token) return false;

    try {
      const res = await fetch(`${API_URL}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: tokens.refresh_token }),
      });
      if (!res.ok) {
        clearAuth();
        return false;
      }
      const newTokens: Tokens = await res.json();
      setStoredTokens(newTokens);
      return true;
    } catch {
      clearAuth();
      return false;
    }
  }, [clearAuth]);

  // On mount: check stored tokens and fetch profile
  useEffect(() => {
    const initAuth = async () => {
      const tokens = getStoredTokens();
      if (!tokens) {
        setIsLoading(false);
        return;
      }

      // Check if access token is still valid
      const payload = parseJWT(tokens.access_token);
      if (payload?.exp && payload.exp * 1000 < Date.now()) {
        // Try refresh
        const refreshed = await refreshAuth();
        if (!refreshed) {
          setIsLoading(false);
          return;
        }
      }

      // Fetch profile
      try {
        const currentTokens = getStoredTokens();
        const res = await fetch(`${API_URL}/api/profile`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentTokens?.access_token}`,
          },
        });
        if (res.ok) {
          const profile = await res.json();
          setUser(profile);
        } else {
          clearAuth();
        }
      } catch {
        // API not available — keep stored tokens, don't clear
      }
      setIsLoading(false);
    };

    initAuth();
  }, [refreshAuth, clearAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Login failed" }));
      throw new Error(err.detail || "Login failed");
    }
    const data = await res.json();
    setStoredTokens({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    });
    setUser(data.user);
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Registration failed" }));
      throw new Error(err.detail || "Registration failed");
    }
    const data = await res.json();
    setStoredTokens({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    });
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    const tokens = getStoredTokens();
    if (tokens?.refresh_token) {
      fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: tokens.refresh_token }),
      }).catch(() => {});
    }
    clearAuth();
  }, [clearAuth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshAuth,
        getAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
