"use client";

import { useEffect, useState } from "react";
import { AppNavMobile, AppNavSidebar } from "@/components/layout/app-nav";
import { ComingSoonProvider } from "@/components/layout/coming-soon-dialog";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

export function AppShell({ children, className }: AppShellProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <ComingSoonProvider>
      <div className="flex min-h-screen bg-background">
        <AppNavSidebar />
        <main className="app-main pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <div className={cn("app-shell-inner animate-fade-up", className)}>
            {children}
          </div>
        </main>
      </div>
      {isMobile && <AppNavMobile />}
    </ComingSoonProvider>
  );
}
