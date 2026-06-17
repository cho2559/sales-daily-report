"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { User, AuthContextType } from "@/types/auth";

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

/**
 * JWT payload의 만료 시간(exp)을 확인하기 위해 base64 디코딩합니다.
 * 패키지 없이 직접 파싱합니다.
 */
function isTokenExpired(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

/**
 * localStorage에서 초기 인증 상태를 읽어오는 함수.
 * useState 지연 초기화(lazy initializer)로 사용합니다.
 * 서버 사이드에서는 typeof window === 'undefined'이므로 null을 반환합니다.
 */
function getInitialToken(): string | null {
  if (typeof window === "undefined") return null;
  const storedToken = localStorage.getItem(TOKEN_KEY);
  if (!storedToken || isTokenExpired(storedToken)) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    return null;
  }
  return storedToken;
}

function getInitialUser(): User | null {
  if (typeof window === "undefined") return null;
  const storedUser = localStorage.getItem(USER_KEY);
  if (!storedUser) return null;
  try {
    return JSON.parse(storedUser) as User;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // 지연 초기화로 localStorage에서 직접 읽어옵니다 (useEffect 없이)
  const [token, setToken] = useState<string | null>(getInitialToken);
  const [user, setUser] = useState<User | null>(getInitialUser);

  // 클라이언트 사이드에서만 실행되므로 isLoading이 불필요하지만,
  // AuthGuard와의 인터페이스 일관성을 위해 false로 고정합니다.
  const isLoading = false;

  const login = useCallback((newToken: string, newUser: User) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    const currentToken = token;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    // 로그아웃 API 호출 (fire-and-forget)
    if (currentToken) {
      fetch("/api/auth/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${currentToken}` },
      }).catch(() => {
        // 서버 측 로그아웃 실패는 무시 — 클라이언트 상태는 이미 초기화됨
      });
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth는 AuthProvider 내부에서 사용해야 합니다.");
  }
  return ctx;
}
