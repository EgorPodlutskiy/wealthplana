"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PRICING_PLANS } from "@/domain/services/subscription.service";
import { cn, formatCurrency } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function PricingPage() {
  return (
    <RequireOnboarding>
      <PricingContent />
    </RequireOnboarding>
  );
}

function PricingContent() {
  const router = useRouter();
  const subscription = useAppStore((s) => s.subscription);
  const upgradeSubscription = useAppStore((s) => s.upgradeSubscription);
  const markPaywallSeen = useAppStore((s) => s.markPaywallSeen);
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");

  const handleUpgrade = () => {
    upgradeSubscription("pro", billing);
    markPaywallSeen();
    router.push("/dashboard");
  };

  return (
    <AppShell>
      <header className="mb-10 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[32px]">
          Раскрой полный потенциал
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-muted">
          Улучшенный прогноз, больше сценариев, еженедельный наставник и геймификация
        </p>
        <div className="mt-6 inline-flex rounded-xl border border-border bg-surface p-1 shadow-[var(--shadow-sm)]">
          {(["monthly", "yearly"] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBilling(b)}
              className={cn(
                "rounded-lg px-5 py-2.5 text-sm font-medium transition-all duration-200",
                billing === b ? "bg-primary text-white shadow" : "text-muted"
              )}
            >
              {b === "monthly" ? "Месяц" : "Год (выгоднее)"}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
        {PRICING_PLANS.map((plan, i) => {
          const price = billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;
          const isCurrent = subscription.tier === plan.tier;

          return (
            <motion.div
              key={plan.tier}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card
                className={cn(
                  "relative h-full",
                  plan.highlighted &&
                    "border-2 border-primary shadow-[var(--shadow-lg)]"
                )}
              >
                {plan.highlighted && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Популярный
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>
                    {plan.tier === "pro" && "Для активных инвесторов"}
                    {plan.tier === "free" && "Начните бесплатно"}
                  </CardDescription>
                  <div className="pt-2">
                    <span className="text-4xl font-bold">
                      {price === 0 ? "0 ₽" : formatCurrency(price)}
                    </span>
                    {plan.tier !== "free" && (
                      <span className="text-muted">
                        /{billing === "yearly" ? "год" : "мес"}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="mb-6 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {plan.tier === "free" ? (
                    <Button variant="outline" className="w-full" disabled={isCurrent}>
                      {isCurrent ? "Текущий план" : "Бесплатно"}
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      variant={plan.highlighted ? "default" : "outline"}
                      disabled={isCurrent}
                      onClick={handleUpgrade}
                    >
                      {isCurrent ? "Текущий план" : `Выбрать ${plan.name}`}
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        Тариф можно изменить в настройках · в MVP оплата — заглушка
      </p>
    </AppShell>
  );
}
