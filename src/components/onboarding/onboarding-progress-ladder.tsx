"use client";

import { motion } from "framer-motion";
import { cn, formatCurrency } from "@/lib/utils";

export const QUEST_BAR_HEIGHT_PX = 200;

const STEP_COUNT = 10;
const CAPTION_HEIGHT_PX = 36;

const ROAD_VB = { w: 800, h: 88 };

const CHEST_SRC = "/images/onboarding-treasure-chest.png";
/** PNG без фона, развёрнут влево */
const CHEST_W = 40;
const CHEST_H = 38;

/** Витиеватая дорога — +100px с каждой стороны, центрирована во viewBox 800px */
const ROAD_STOPS = [
  { step: 1, x: 140, y: 56 },
  { step: 2, x: 198, y: 30 },
  { step: 3, x: 255, y: 56 },
  { step: 4, x: 313, y: 72 },
  { step: 5, x: 371, y: 56 },
  { step: 6, x: 429, y: 30 },
  { step: 7, x: 487, y: 56 },
  { step: 8, x: 544, y: 72 },
  { step: 9, x: 602, y: 56 },
  { step: 10, x: 660, y: 30 },
] as const;

const ROAD_PATH = [
  "M 140,56",
  "C 160,56 176,30 198,30",
  "C 222,30 237,56 255,56",
  "C 274,56 289,72 313,72",
  "C 332,72 347,56 371,56",
  "C 390,56 405,30 429,30",
  "C 448,30 463,56 487,56",
  "C 506,56 521,72 544,72",
  "C 563,72 578,56 602,56",
  "C 621,56 636,30 660,30",
].join(" ");

interface OnboardingProgressLadderProps {
  targetAmount: number;
  monthsToGoal: number;
  level: number;
  levelName: string;
  streak: number;
  badgeIcon: string;
  badgeName: string;
  totalPoints: number;
  currentStep?: number;
  className?: string;
}

function pluralMonths(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "месяц";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "месяца";
  return "месяцев";
}

function progressAlongRoad(step: number): number {
  const clamped = Math.min(Math.max(step, 1), STEP_COUNT);
  return ((clamped - 1) / (STEP_COUNT - 1)) * 100;
}

const CHAR_W = 24;
const CHAR_H = 32;

/** Сундук — PNG, якорь снизу по центру, не выходит за clipPath */
function TreasureChestImage({ x, y }: { x: number; y: number }) {
  const left = x - CHEST_W / 2;
  const top = y - CHEST_H + 8;

  return (
    <image
      href={CHEST_SRC}
      x={left}
      y={top}
      width={CHEST_W}
      height={CHEST_H}
      preserveAspectRatio="xMidYMax meet"
    />
  );
}

function CupheadCharacterGroup({ x, y }: { x: number; y: number }) {
  const scale = CHAR_W / 62;
  const tx = x - CHAR_W / 2;
  const ty = y - CHAR_H + 5;

  return (
    <g transform={`translate(${tx}, ${ty})`}>
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0,0; 0,-2.5; 0,0"
          dur="1.6s"
          repeatCount="indefinite"
        />
        <g transform={`scale(${scale})`}>
          <ellipse cx="31" cy="76" rx="12" ry="2.5" fill="rgba(0,0,0,0.12)" />
          <path d="M22 68 L18 78 M40 68 L44 78" stroke="#1a1a1a" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="24" y="66" width="8" height="5" rx="2" fill="#1a1a1a" />
          <rect x="30" y="66" width="8" height="5" rx="2" fill="#1a1a1a" />
          <path d="M26 48 Q31 44 36 48 L38 62 Q31 66 24 62 Z" fill="#E53935" stroke="#1a1a1a" strokeWidth="2" />
          <path d="M28 48 L28 38 Q31 34 34 38 L34 48" fill="#FAFAFA" stroke="#1a1a1a" strokeWidth="2" />
          <path d="M14 42 Q8 36 10 28 M48 42 Q54 36 52 28" stroke="#1a1a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="10" cy="26" rx="5" ry="6" fill="#FFF" stroke="#1a1a1a" strokeWidth="2" />
          <ellipse cx="52" cy="26" rx="5" ry="6" fill="#FFF" stroke="#1a1a1a" strokeWidth="2" />
          <circle cx="31" cy="22" r="17" fill="#FFE082" stroke="#1a1a1a" strokeWidth="2.5" />
          <path d="M16 14 Q31 2 46 14 L44 18 Q31 8 18 18 Z" fill="#1a1a1a" />
          <ellipse cx="24" cy="20" rx="7" ry="8" fill="#FFF" stroke="#1a1a1a" strokeWidth="2" />
          <ellipse cx="38" cy="20" rx="7" ry="8" fill="#FFF" stroke="#1a1a1a" strokeWidth="2" />
          <circle cx="26" cy="22" r="3" fill="#1a1a1a" />
          <circle cx="40" cy="22" r="3" fill="#1a1a1a" />
          <circle cx="31" cy="28" r="3" fill="#FF7043" stroke="#1a1a1a" strokeWidth="1.5" />
          <path d="M24 32 Q31 38 38 32" stroke="#1a1a1a" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

function WindingRoadMap({ currentStep }: { currentStep: number }) {
  const clampedStep = Math.min(Math.max(currentStep, 1), STEP_COUNT);
  const activeStop = ROAD_STOPS[clampedStep - 1]!;
  const roadProgress = progressAlongRoad(clampedStep);

  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg
        viewBox={`0 0 ${ROAD_VB.w} ${ROAD_VB.h}`}
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full max-w-[800px]"
        role="img"
        aria-label={`Прогресс: шаг ${clampedStep} из ${STEP_COUNT}`}
      >
        <defs>
          <linearGradient id="road-progress" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="55%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <clipPath id="road-map-clip">
            <rect x="0" y="0" width={ROAD_VB.w} height={ROAD_VB.h} />
          </clipPath>
        </defs>

        <g clipPath="url(#road-map-clip)">
        {/* Обочина */}
        <path
          d={ROAD_PATH}
          fill="none"
          stroke="#8B7355"
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Непройденная дорога */}
        <path
          d={ROAD_PATH}
          fill="none"
          stroke="#D4C4A8"
          strokeWidth={18}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Пройденный участок */}
        <motion.path
          d={ROAD_PATH}
          fill="none"
          stroke="url(#road-progress)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={100}
          initial={{ strokeDasharray: "100", strokeDashoffset: 100 }}
          animate={{ strokeDasharray: "100", strokeDashoffset: 100 - roadProgress }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        {/* Разметка по центру */}
        <path
          d={ROAD_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth={2}
          strokeDasharray="5 7"
          strokeLinecap="round"
        />

        {ROAD_STOPS.map(({ step, x, y }) => {
          const isDone = step < clampedStep;
          const isActive = step === clampedStep;
          const isGoal = step === STEP_COUNT;

          if (isGoal) {
            return (
              <g key={step}>
                {isActive && (
                  <circle cx={x} cy={y} r={18} fill="none" stroke="#F59E0B" strokeWidth={1.5} opacity={0.55}>
                    <animate attributeName="r" values="16;22;16" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.55;0;0.55" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}
                <TreasureChestImage x={x} y={y} />
              </g>
            );
          }

          return (
            <g key={step}>
              <circle
                cx={x}
                cy={y}
                r={isActive ? 13 : 11}
                fill={
                  isActive ? "#FFE082" : isDone ? "#34D399" : "#FFFFFF"
                }
                stroke={isActive ? "#1a1a1a" : isDone ? "#047857" : "#94A3B8"}
                strokeWidth={2}
              />
              <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize={10}
                fontWeight="700"
                fill={isDone ? "#FFFFFF" : isActive ? "#1a1a1a" : "#64748B"}
              >
                {step}
              </text>
              {isActive && (
                <circle cx={x} cy={y} r={16} fill="none" stroke="#4F46E5" strokeWidth={1.5} opacity={0.5}>
                  <animate attributeName="r" values="13;18;13" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
            </g>
          );
        })}

        <CupheadCharacterGroup x={activeStop.x} y={activeStop.y} />
        </g>
      </svg>
    </div>
  );
}

function QuestProgressBar({
  currentStep,
  monthsToGoal,
  targetAmount,
}: {
  currentStep: number;
  monthsToGoal: number;
  targetAmount: number;
}) {
  const clampedStep = Math.min(Math.max(currentStep, 1), STEP_COUNT);
  const goalLabel = formatCurrency(targetAmount, "RUB", true);
  const roadHeight = QUEST_BAR_HEIGHT_PX - CAPTION_HEIGHT_PX;

  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-b from-sky-50/80 via-white to-amber-50/60 shadow-sm"
      style={{ height: QUEST_BAR_HEIGHT_PX }}
    >
      {/* Середина — витиеватая дорога */}
      <div className="min-h-0 shrink-0 px-0 pt-1" style={{ height: roadHeight }}>
        <WindingRoadMap currentStep={currentStep} />
      </div>

      {/* Низ — подпись */}
      <div
        className="flex shrink-0 items-center justify-center border-t border-indigo-100/80 bg-white/70 px-3 text-center text-[11px] leading-tight text-muted sm:text-xs"
        style={{ height: CAPTION_HEIGHT_PX }}
      >
        <p className="m-0 text-center whitespace-pre">
          {`Шаг ${clampedStep} из ${STEP_COUNT} · `}
          <span className="font-medium text-foreground">
            {monthsToGoal} {pluralMonths(monthsToGoal)}
          </span>
          {`   до   `}
          <span className="font-medium text-success">{goalLabel}</span>
        </p>
      </div>
    </div>
  );
}

export function OnboardingProgressLadder({
  targetAmount,
  monthsToGoal,
  level,
  levelName,
  streak,
  badgeIcon,
  badgeName,
  totalPoints,
  currentStep = 1,
  className,
}: OnboardingProgressLadderProps) {
  return (
    <div className={cn("space-y-4 px-6 pb-6", className)}>
      <QuestProgressBar
        currentStep={currentStep}
        monthsToGoal={monthsToGoal}
        targetAmount={targetAmount}
      />

      <div className="grid grid-cols-3 gap-4 divide-x divide-border">
        <div className="text-center">
          <span className="text-2xl">🔥</span>
          <p className="mt-1 font-semibold">{streak} дней</p>
          <p className="text-xs text-muted">Серия</p>
        </div>
        <div className="text-center">
          <span className="text-2xl">⭐</span>
          <p className="mt-1 font-semibold">
            Уровень {level}: {levelName}
          </p>
          <p className="text-xs text-muted">Уровень</p>
        </div>
        <div className="text-center">
          <span className="text-2xl">{badgeIcon}</span>
          <p className="mt-1 text-sm font-semibold">{badgeName}</p>
          <p className="text-xs text-muted">Создана первая цель</p>
        </div>
      </div>

      <p className="text-center text-sm font-medium text-primary">
        +{totalPoints} очков за первую цель
      </p>
    </div>
  );
}
