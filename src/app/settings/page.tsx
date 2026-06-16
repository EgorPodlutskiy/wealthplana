"use client";

import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { RequireOnboarding } from "@/components/layout/require-onboarding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { getProfileReturnRate } from "@/domain/services/forecast.service";
import { formatPercent } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

export default function SettingsPage() {
  return (
    <RequireOnboarding>
      <SettingsContent />
    </RequireOnboarding>
  );
}

function SettingsContent() {
  const profile = useAppStore((s) => s.profile)!;
  const subscription = useAppStore((s) => s.subscription);
  const toggleGamification = useAppStore((s) => s.toggleGamification);
  const updateCapital = useAppStore((s) => s.updateCapital);
  const updateReturnRate = useAppStore((s) => s.updateReturnRate);
  const loadDemoData = useAppStore((s) => s.loadDemoData);
  const resetApp = useAppStore((s) => s.resetApp);

  return (
    <AppShell>
      <PageHeader
        title="Настройки"
        description="Профиль и предпочтения"
      />

      <div className="max-w-lg space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Подписка</CardTitle>
            <CardDescription className="capitalize">
              {subscription.tier}
              {subscription.billingPeriod && ` · ${subscription.billingPeriod}`}
            </CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Геймификация</CardTitle>
            <CardDescription>Серии, бейджи, челленджи</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <Label>Включить геймификацию</Label>
              <Switch checked={profile.gamificationEnabled} onCheckedChange={toggleGamification} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ставка роста капитала</CardTitle>
            <CardDescription>
              Текущая: {formatPercent(getProfileReturnRate(profile))} · реинвестирование ежемесячно
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Label htmlFor="returnRate">% годовых</Label>
            <Input
              id="returnRate"
              type="number"
              step="0.1"
              min={0}
              max={30}
              className="mt-2"
              defaultValue={getProfileReturnRate(profile)}
              onBlur={(e) => updateReturnRate(Number(e.target.value))}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Обновить капитал</CardTitle>
            <CardDescription>+ streak point за обновление</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Накопления</Label>
              <MoneyInput
                className="mt-2"
                value={profile.currentSavings}
                onChange={(v) => updateCapital(v, profile.currentInvestments)}
              />
            </div>
            <div>
              <Label>Инвестиции</Label>
              <MoneyInput
                className="mt-2"
                value={profile.currentInvestments}
                onChange={(v) => updateCapital(profile.currentSavings, v)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Демо</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full" onClick={loadDemoData}>
              Загрузить демо-данные
            </Button>
            <Button variant="destructive" className="w-full" onClick={resetApp}>
              Сбросить все данные
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
