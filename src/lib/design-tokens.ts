export const colors = {
  background: "#FFFFFF",
  backgroundSoft: "#F7F7F9",
  textPrimary: "#1A1A1A",
  textSecondary: "#6B6B6B",
  border: "#E5E5E5",
  primary: "#4F46E5",
  primaryHover: "#4338CA",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  chartBase: "#4F46E5",
  chartOptimistic: "#10B981",
  chartStress: "#EF4444",
} as const;

export const typography = {
  h1: "text-[28px] md:text-[32px] font-semibold tracking-tight text-[#1A1A1A]",
  h2: "text-xl md:text-2xl font-semibold tracking-tight text-[#1A1A1A]",
  body: "text-sm md:text-base font-normal text-[#1A1A1A]",
  small: "text-xs font-normal text-[#6B6B6B]",
  number: "text-2xl md:text-4xl font-bold tracking-tight tabular-nums",
  numberSm: "text-xl md:text-2xl font-semibold tabular-nums",
} as const;

export const shadows = {
  card: "shadow-[0_2px_12px_rgba(0,0,0,0.06)]",
  cardHover: "shadow-[0_8px_24px_rgba(0,0,0,0.08)]",
  elevated: "shadow-[0_12px_40px_rgba(79,70,229,0.12)]",
} as const;

export const transitions = {
  default: "transition-all duration-200 ease-out",
  slow: "transition-all duration-300 ease-out",
} as const;
