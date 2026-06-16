"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  LineChart,
  MessageSquare,
  Trophy,
  Settings,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useComingSoon } from "@/components/layout/coming-soon-dialog";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  comingSoon?: boolean;
};

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Дашборд", icon: LayoutDashboard },
  { href: "/plan", label: "Цели", icon: Target },
  { href: "/simulator", label: "Сценарии", icon: LineChart, comingSoon: true },
  { href: "/coach", label: "Наставник", icon: MessageSquare, comingSoon: true },
  { href: "/achievements", label: "Бейджи", icon: Trophy, comingSoon: true },
];

function SidebarNavItem({
  item,
  active,
  onComingSoon,
}: {
  item: NavItem;
  active: boolean;
  onComingSoon: () => void;
}) {
  const { label, icon: Icon, href, comingSoon } = item;
  const className = cn(
    "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors",
    comingSoon
      ? "cursor-not-allowed text-muted/60"
      : active
        ? "bg-primary-soft text-primary"
        : "text-muted hover:bg-[var(--border-subtle)] hover:text-foreground"
  );

  if (comingSoon) {
    return (
      <button type="button" className={className} onClick={onComingSoon}>
        <Icon className="h-[18px] w-[18px] shrink-0" />
        {label}
      </button>
    );
  }

  return (
    <Link href={href} className={className}>
      <Icon className="h-[18px] w-[18px] shrink-0" />
      {label}
    </Link>
  );
}

function MobileNavItem({
  item,
  active,
  onComingSoon,
}: {
  item: NavItem;
  active: boolean;
  onComingSoon: () => void;
}) {
  const { label, icon: Icon, comingSoon } = item;
  const className = cn(
    "flex min-w-[60px] flex-1 flex-col items-center gap-1.5 rounded-xl py-2.5 text-[10px] font-medium",
    comingSoon
      ? "cursor-not-allowed text-muted/60"
      : active
        ? "text-primary"
        : "text-muted"
  );

  if (comingSoon) {
    return (
      <button type="button" className={className} onClick={onComingSoon}>
        <Icon className="h-5 w-5" />
        <span className="truncate">{label.split(" ")[0]}</span>
      </button>
    );
  }

  return (
    <Link href={item.href} className={className}>
      <Icon className={cn("h-5 w-5", active && "stroke-[2.5]")} />
      <span className="truncate">{label.split(" ")[0]}</span>
    </Link>
  );
}

export function AppNavSidebar() {
  const pathname = usePathname();
  const { openComingSoon } = useComingSoon();

  return (
    <aside className="app-sidebar">
      <div className="flex h-full flex-col p-5">
        <Link href="/dashboard" className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-[var(--shadow-md)]">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Wealth Plan</p>
            <p className="text-xs text-muted">Финансовая система</p>
          </div>
        </Link>

        <nav className="flex flex-1 flex-col gap-2">
          {navItems.map((item) => (
            <SidebarNavItem
              key={item.href}
              item={item}
              active={pathname === item.href}
              onComingSoon={openComingSoon}
            />
          ))}
        </nav>

        <button
          type="button"
          onClick={openComingSoon}
          className="mt-4 flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted/60 transition-colors"
        >
          <Settings className="h-[18px] w-[18px] shrink-0" />
          Настройки
        </button>
      </div>
    </aside>
  );
}

export function AppNavMobile() {
  const pathname = usePathname();
  const { openComingSoon } = useComingSoon();

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface/95 backdrop-blur-lg">
      <div className="mx-auto flex max-w-lg justify-between gap-2 px-3 py-2.5">
        {navItems.map((item) => (
          <MobileNavItem
            key={item.href}
            item={item}
            active={pathname === item.href}
            onComingSoon={openComingSoon}
          />
        ))}
      </div>
    </nav>
  );
}

/** @deprecated Используйте AppNavSidebar + AppNavMobile через AppShell */
export function AppNav() {
  return (
    <>
      <AppNavSidebar />
      <AppNavMobile />
    </>
  );
}
