"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/use-app-store";

export function RequireOnboarding({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (hydrated && (!profile || !profile.onboardingCompleted)) {
      router.replace("/onboarding");
    }
  }, [hydrated, profile, router]);

  if (!hydrated || !profile?.onboardingCompleted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
