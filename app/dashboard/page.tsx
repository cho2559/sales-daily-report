import AppLayout from "@/components/layout/AppLayout";

/**
 * SCR-100 / SCR-200 대시보드 — 플레이스홀더
 * 실제 대시보드 UI는 별도 이슈에서 구현됩니다.
 */
export default function DashboardPage() {
  return (
    <AppLayout>
      <div className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-lg font-semibold text-card-foreground">대시보드</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          대시보드 화면은 별도 이슈에서 구현됩니다.
        </p>
      </div>
    </AppLayout>
  );
}
