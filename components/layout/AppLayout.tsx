"use client";

import GNB from "./GNB";
import AuthGuard from "@/components/auth/AuthGuard";
import type { Role } from "@/types/auth";

interface AppLayoutProps {
  children: React.ReactNode;
  /** 이 레이아웃을 사용하는 페이지에 접근 가능한 역할. 미지정 시 인증만 확인 */
  allowedRoles?: Role[];
}

/**
 * GNB + 본문 영역으로 구성된 공통 레이아웃.
 * AuthGuard로 미인증/권한 없는 접근을 차단합니다.
 */
export default function AppLayout({ children, allowedRoles }: AppLayoutProps) {
  return (
    <AuthGuard allowedRoles={allowedRoles}>
      <div className="min-h-screen flex flex-col bg-background">
        <GNB />
        <main className="flex-1 mx-auto w-full max-w-screen-xl px-4 py-6">
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}
