"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

interface PointsToastProps {
  points: number;
  message?: string;
  visible: boolean;
  onDone?: () => void;
}

export function PointsToast({
  points,
  message,
  visible,
  onDone,
}: PointsToastProps) {
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-24 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-primary/20 bg-surface px-5 py-3 shadow-[var(--shadow-lg)] md:bottom-8"
        >
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="font-semibold text-foreground">
            +{points} очков
          </span>
          {message && (
            <span className="text-sm text-muted">· {message}</span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
