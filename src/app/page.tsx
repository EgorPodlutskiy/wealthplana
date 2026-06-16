"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BarChart3, Target, Sparkles } from "lucide-react";
import { OnboardingStrategyChart } from "@/components/charts/onboarding-strategy-chart";
import { Button } from "@/components/ui/button";
import {
  buildChartSeries,
  buildComparisonChartData,
  DEFAULT_KEY_RATE_CBR,
} from "@/domain/services/onboarding.service";
import { useAppStore } from "@/store/use-app-store";
import { formatCurrency } from "@/lib/utils";

/** Демо для карточки на главной — как на экране «Твой план создан» */
const DEMO_CAPITAL = 1_200_000;
const DEMO_MONTHLY = 40_000;
const DEMO_GOAL = 5_000_000;
const DEMO_HORIZON_YEARS = 5;
const DEMO_RETURN_PCT = DEFAULT_KEY_RATE_CBR;
const DEMO_TARGET_YEAR = new Date().getFullYear() + DEMO_HORIZON_YEARS;

const LANDING_CHART_DATA = buildComparisonChartData(
  DEMO_CAPITAL,
  DEMO_MONTHLY,
  DEMO_RETURN_PCT,
  DEMO_HORIZON_YEARS
);
const LANDING_CHART_SERIES = buildChartSeries(DEMO_RETURN_PCT);
const LANDING_FORECAST =
  LANDING_CHART_DATA[LANDING_CHART_DATA.length - 1]?.invested ?? DEMO_CAPITAL;

export default function HomePage() {
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (hydrated && profile?.onboardingCompleted) router.replace("/dashboard");
  }, [hydrated, profile, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (profile?.onboardingCompleted) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <BarChart3 className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">Wealth Plan</span>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/pricing">Тарифы</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-16 pt-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-lg">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Персональная финансовая система
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
              Планируйте капитал.
              <br />
              Инвестируйте.
              <br />
              <span className="text-primary">Достигайте целей.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              Цели, сценарии, прогноз и наставник в одном приложении.
              Увидьте свой финансовый путь за 5 минут.
            </p>
            <div className="mt-8 flex justify-center">
              <Button asChild size="lg" className="h-12 px-8">
                <Link href="/onboarding">
                  Начать бесплатно <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-md)] sm:p-8">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  Прогноз капитала
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums sm:text-3xl">
                  {formatCurrency(LANDING_FORECAST)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  через {DEMO_HORIZON_YEARS} лет · взнос {formatCurrency(DEMO_MONTHLY)}/мес
                </p>
              </div>
              <BadgePill>
                Ключевая ставка{" "}
                {DEFAULT_KEY_RATE_CBR.toLocaleString("ru-RU", {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
                %
              </BadgePill>
            </div>

            <OnboardingStrategyChart
              data={LANDING_CHART_DATA}
              series={LANDING_CHART_SERIES}
              targetAmount={DEMO_GOAL}
              targetYear={DEMO_TARGET_YEAR}
              height={220}
              showGoalStatus={false}
            />

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: Target, title: "Цели" },
                { icon: BarChart3, title: "Сценарии" },
                { icon: Sparkles, title: "Наставник" },
              ].map(({ icon: Icon, title }) => (
                <div
                  key={title}
                  className="rounded-xl bg-[var(--border-subtle)] p-4 text-center"
                >
                  <Icon className="mx-auto h-5 w-5 text-primary" />
                  <p className="mt-2 text-xs font-medium">{title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function BadgePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-right text-[11px] font-medium leading-tight text-primary sm:text-xs">
      {children}
    </span>
  );
}
