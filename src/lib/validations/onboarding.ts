import { z } from "zod";

export const incomeStepSchema = z.object({
  monthly_income: z.number().positive("Доход должен быть больше 0"),
  monthly_expenses: z.number().positive("Расходы должны быть больше 0"),
});

export const capitalStepSchema = z.object({
  current_investments: z.number().min(0, "Не может быть отрицательным"),
});

export const goalStepSchema = z.object({
  goal_type: z.enum([
    "capital",
    "apartment",
    "education",
    "retirement",
    "passive_income",
    "emergency",
  ]),
  target_amount: z.number().positive("Сумма должна быть больше 0"),
  target_date: z
    .number()
    .int()
    .min(new Date().getFullYear() + 1, "Год должен быть в будущем")
    .max(new Date().getFullYear() + 50, "Укажите реалистичный год"),
});

export const riskStepSchema = z.object({
  risk_profile: z
    .enum(["low", "medium", "high"], { message: "Выберите риск-профиль" })
    .nullable()
    .refine((v) => v !== null, { message: "Выберите риск-профиль" }),
  reinvestment_frequency: z.enum(["monthly", "annual"], {
    message: "Выберите режим реинвестирования",
  }),
});

/** @deprecated use riskStepSchema */
export const riskHorizonStepSchema = riskStepSchema;

export type IncomeStepData = z.infer<typeof incomeStepSchema>;
export type CapitalStepData = z.infer<typeof capitalStepSchema>;
export type GoalStepData = z.infer<typeof goalStepSchema>;
export type RiskStepData = z.infer<typeof riskStepSchema>;
export type RiskHorizonStepData = RiskStepData;
