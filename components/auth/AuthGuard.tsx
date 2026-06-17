"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import type { Role } from "@/types/auth";

interface AuthGuardProps {
  children: React.ReactNode;
  /** 이 페이지에 접근 허용할 역할 목록. 미지정 시 인증만 확인 */
  allowedRoles?: Role[];
}

/**
 * 미인증 사용자 → /login 리다이렉트
 * 권한 없는 역할 → /dashboard 리다이렉트
 * 로딩 중에는 빈 화면 렌더링 (토큰 복원 대기)
 */
export default function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      // 미인증 → 로그인 페이지로
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      // 권한 없음 → 대시보드로
      router.replace("/dashboard");
    }
  }, [isLoading, user, allowedRoles, router, pathname]);

  // 로딩 중이거나 리다이렉트 대기 중에는 아무것도 렌더링하지 않음
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground text-sm">로딩 중...</div>
      </div>
    );
  }

  if (!user) return null;

  if (allowedRoles && !allowedRoles.includes(user.role)) return null;

  return <>{children}</>;
}
