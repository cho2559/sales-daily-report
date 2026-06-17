"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

/**
 * SCR-001 로그인 화면 — 플레이스홀더
 * 실제 UI는 별도 이슈에서 구현됩니다.
 * 이미 로그인된 경우 대시보드로 리다이렉트합니다.
 */
export default function LoginPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-8 shadow-sm">
        <h1 className="mb-6 text-center text-xl font-semibold text-card-foreground">
          영업 일일 보고 시스템
        </h1>
        <p className="text-center text-sm text-muted-foreground">
          로그인 화면은 별도 이슈에서 구현됩니다.
        </p>
      </div>
    </div>
  );
}
