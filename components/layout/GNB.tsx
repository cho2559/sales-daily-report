"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/auth";

interface NavItem {
  label: string;
  href: string;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "대시보드",
    href: "/dashboard",
    roles: ["SALESPERSON", "MANAGER", "ADMIN"],
  },
  {
    label: "내 보고서",
    href: "/reports",
    roles: ["SALESPERSON"],
  },
  {
    label: "전체 보고서",
    href: "/reports/all",
    roles: ["MANAGER", "ADMIN"],
  },
  {
    label: "고객 관리",
    href: "/customers",
    roles: ["ADMIN"],
  },
  {
    label: "사원 관리",
    href: "/users",
    roles: ["ADMIN"],
  },
];

const ROLE_LABELS: Record<Role, string> = {
  SALESPERSON: "영업사원",
  MANAGER: "상급자",
  ADMIN: "관리자",
};

export default function GNB() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-screen-xl items-center px-4 gap-6">
        {/* 로고 */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-semibold text-foreground hover:text-foreground/80 transition-colors"
        >
          <span className="text-sm font-bold tracking-tight">
            영업 일일 보고
          </span>
        </Link>

        {/* 네비게이션 메뉴 */}
        <nav className="flex items-center gap-1 flex-1">
          {visibleItems.map((item) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* 사용자 정보 + 로그아웃 */}
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs hidden sm:flex">
            {ROLE_LABELS[user.role]}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {user.name}
              <span className="text-muted-foreground text-xs">▾</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-destructive focus:text-destructive cursor-pointer"
              >
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
