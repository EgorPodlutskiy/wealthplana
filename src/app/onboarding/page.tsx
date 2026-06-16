"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, ChevronRight, Sparkles, Loader2 } from "lucide-react";
import { OnboardingProgress } from "@/components/onboarding/onboarding-progress";
import { RiskSelector, ReinvestmentSelector } from "@/components/onboarding/risk-horizon-selectors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockOnboardingComplete } from "@/domain/services/onboarding.service";
import type { OnboardingFormData } from "@/domain/types/onboarding";
import { GOAL_TYPE_LABELS, type GoalType } from "@/domain/types";
import {
  capitalStepSchema,
  goalStepSchema,
  incomeStepSchema,
  riskStepSchema,
} from "@/lib/validations/onboarding";
import { formatCurrency, formatInputYear } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";

const slideVariants = {
  enter: { opacity: 0, x: 24 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
};

const INITIAL_FORM: OnboardingFormData = {
  monthly_income: 120000,
  monthly_expenses: 80000,
  current_savings: 0,
  current_investments: 700000,
  goal_type: "capital",
  target_amount: 5000000,
  target_date: new Date().getFullYear() + 5,
  risk_profile: "medium",
  reinvestment_frequency: "monthly",
};

function parseZodErrors(err: unknown): Record<string, string> {
  if (err && typeof err === "object" && "issues" in err) {
    const zodErr = err as { issues: { path: (string | number)[]; message: string }[] };
    const errors: Record<string, string> = {};
    zodErr.issues.forEach((i) => {
      errors[String(i.path[0] ?? "form")] = i.message;
    });
    return errors;
  }
  return { form: "Проверьте введённые данные" };
}

export default function OnboardingPage() {
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);
  const completeOnboardingWithResult = useAppStore((s) => s.completeOnboardingWithResult);

  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState<OnboardingFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profile?.onboardingCompleted) {
      router.replace("/dashboard");
    }
  }, [profile, router]);

  const update = <K extends keyof OnboardingFormData>(
    key: K,
    value: OnboardingFormData[K]
  ) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validateStep = (step: number): boolean => {
    setErrors({});
    try {
      if (step === 2) {
        incomeStepSchema.parse({
          monthly_income: form.monthly_income,
          monthly_expenses: form.monthly_expenses,
        });
      }
      if (step === 3) {
        capitalStepSchema.parse({
          current_investments: form.current_investments,
        });
      }
      if (step === 4) {
        goalStepSchema.parse({
          goal_type: form.goal_type,
          target_amount: form.target_amount,
          target_date: form.target_date,
        });
      }
      if (step === 5) {
        incomeStepSchema.parse({
          monthly_income: form.monthly_income,
          monthly_expenses: form.monthly_expenses,
        });
        capitalStepSchema.parse({
          current_investments: form.current_investments,
        });
        goalStepSchema.parse({
          goal_type: form.goal_type,
          target_amount: form.target_amount,
          target_date: form.target_date,
        });
        riskStepSchema.parse({
          risk_profile: form.risk_profile,
          reinvestment_frequency: form.reinvestment_frequency,
        });
      }
      return true;
    } catch (err) {
      setErrors(parseZodErrors(err));
      return false;
    }
  };

  const finishOnboarding = async () => {
    if (!validateStep(5)) return;
    setIsSubmitting(true);
    try {
      const computed = await mockOnboardingComplete(form);
      completeOnboardingWithResult(form, computed);
      router.replace("/dashboard");
    } catch (err) {
      console.error("Onboarding failed:", err);
      setErrors({ form: "Не удалось создать план. Попробуйте ещё раз." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentStep > 1 && currentStep < 5 && !validateStep(currentStep)) return;
    if (currentStep < 5) {
      setCurrentStep((s) => s + 1);
      return;
    }
    finishOnboarding();
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep((s) => s - 1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 py-6 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-1 flex-col"
          >
            {currentStep === 1 && (
              <div className="flex-1">
                <h1 className="text-2xl font-bold md:text-3xl">Привет, 👋</h1>
                <p className="mt-2 text-muted">
                  Мы создадим твой личный финансовый план, покажем важность инвестиций
                  и сколько у тебя будет денег через N лет.
                </p>
                <div className="mt-10 flex justify-center">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="flex h-40 w-40 items-center justify-center rounded-3xl bg-gradient-to-br from-primary-soft to-success-soft shadow-[var(--shadow-md)]"
                  >
                    <TrendingUp className="h-20 w-20 text-primary" strokeWidth={1.5} />
                  </motion.div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex-1">
                <h2 className="text-xl font-bold md:text-2xl">Доход и расходы</h2>
                <p className="mt-1 text-muted">
                  Сколько ты зарабатываешь и тратишь в месяц?
                </p>
                <div className="mt-8 space-y-5">
                  <div>
                    <Label>Доход (net в месяц)</Label>
                    <MoneyInput
                      className="mt-2"
                      value={form.monthly_income}
                      onChange={(v) => update("monthly_income", v)}
                    />
                    {errors.monthly_income && (
                      <p className="mt-1 text-sm text-danger">{errors.monthly_income}</p>
                    )}
                  </div>
                  <div>
                    <Label>Расходы (в месяц)</Label>
                    <MoneyInput
                      className="mt-2"
                      value={form.monthly_expenses}
                      onChange={(v) => update("monthly_expenses", v)}
                    />
                    {errors.monthly_expenses && (
                      <p className="mt-1 text-sm text-danger">{errors.monthly_expenses}</p>
                    )}
                  </div>
                  <p className="text-xs text-muted">
                    Если не точно, можно позже уточнить.
                  </p>
                  {form.monthly_income > 0 && form.monthly_expenses > 0 && (
                    <div className="rounded-xl bg-primary-soft p-4">
                      <p className="text-sm text-muted">Свободно в месяц</p>
                      <p className="text-xl font-bold text-primary">
                        {formatCurrency(
                          Math.max(0, form.monthly_income - form.monthly_expenses)
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex-1">
                <h2 className="text-xl font-bold md:text-2xl">Капитал</h2>
                <p className="mt-1 text-muted">
                  Сколько у тебя сейчас в инвестициях?
                </p>
                <div className="mt-8 space-y-5">
                  <div>
                    <Label>Инвестиции</Label>
                    <MoneyInput
                      className="mt-2"
                      value={form.current_investments}
                      onChange={(v) => update("current_investments", v)}
                    />
                    {errors.current_investments && (
                      <p className="mt-1 text-sm text-danger">{errors.current_investments}</p>
                    )}
                  </div>
                  <p className="text-xs text-muted">
                    Если не помнишь точную цифру, можно позже уточнить.
                  </p>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="flex-1">
                <h2 className="text-xl font-bold md:text-2xl">Твоя главная цель</h2>
                <p className="mt-1 text-muted">На что ты хочешь накопить и когда.</p>
                <div className="mt-8 space-y-5">
                  <div>
                    <Label>Тип цели</Label>
                    <Select
                      value={form.goal_type}
                      onValueChange={(v) => update("goal_type", v as GoalType)}
                    >
                      <SelectTrigger className="mt-2 h-11">
                        <SelectValue>
                          {` ${GOAL_TYPE_LABELS[form.goal_type]}`}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(GOAL_TYPE_LABELS).map(([k, v]) => (
                          <SelectItem key={k} value={k}>
                            {v}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Целевая сумма</Label>
                    <MoneyInput
                      className="mt-2"
                      value={form.target_amount}
                      onChange={(v) => update("target_amount", v)}
                    />
                    {errors.target_amount && (
                      <p className="mt-1 text-sm text-danger">{errors.target_amount}</p>
                    )}
                  </div>
                  <div>
                    <Label>Дата цели (год)</Label>
                    <Input
                      className="mt-2 tabular-nums"
                      type="text"
                      inputMode="numeric"
                      value={formatInputYear(form.target_date)}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/[^\d]/g, "");
                        if (digits) update("target_date", Number(digits));
                      }}
                      onBlur={() => {
                        const min = new Date().getFullYear() + 1;
                        const max = new Date().getFullYear() + 50;
                        if (form.target_date < min) update("target_date", min);
                        if (form.target_date > max) update("target_date", max);
                      }}
                    />
                    {errors.target_date && (
                      <p className="mt-1 text-sm text-danger">{errors.target_date}</p>
                    )}
                  </div>
                  <p className="text-xs text-muted">
                    Сначала одна главная цель, потом можно добавить другие.
                  </p>
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div className="flex-1">
                <h2 className="text-xl font-bold md:text-2xl">Риск-профиль</h2>
                <p className="mt-1 text-muted">
                  Как ты относишься к риску при инвестировании?
                </p>
                <div className="mt-8 space-y-6">
                  <div>
                    <Label className="mb-3 block">Твой риск-профиль</Label>
                    <RiskSelector
                      value={form.risk_profile}
                      onChange={(v) => update("risk_profile", v)}
                    />
                    {errors.risk_profile && (
                      <p className="mt-2 text-sm text-danger">{errors.risk_profile}</p>
                    )}
                  </div>
                  <div>
                    <Label className="mb-3 block">Как реинвестировать доход?</Label>
                    <ReinvestmentSelector
                      value={form.reinvestment_frequency}
                      onChange={(v) => update("reinvestment_frequency", v)}
                    />
                    <p className="mt-2 text-xs text-muted">
                      Этот режим будет использован в прогнозе и на графике.
                    </p>
                    {errors.reinvestment_frequency && (
                      <p className="mt-2 text-sm text-danger">
                        {errors.reinvestment_frequency}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 space-y-4 pb-4">
          <OnboardingProgress step={currentStep} total={5} />
          {errors.form && (
            <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
              {errors.form}
            </p>
          )}
          <div className="flex gap-3">
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                className="px-6"
                onClick={handleBack}
                disabled={isSubmitting}
              >
                {" Назад "}
              </Button>
            )}
            <Button
              type="button"
              className="flex-1"
              size="lg"
              onClick={handleNext}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Считаем план…
                </>
              ) : currentStep === 5 ? (
                <>
                  <Sparkles className="h-4 w-4" /> Создать план
                </>
              ) : (
                <>
                  Продолжить
                  {currentStep > 1 && <ChevronRight className="h-4 w-4" />}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
