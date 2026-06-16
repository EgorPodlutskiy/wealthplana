"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";

type ComingSoonContextValue = {
  openComingSoon: () => void;
};

const ComingSoonContext = createContext<ComingSoonContextValue | null>(null);

export function useComingSoon() {
  const ctx = useContext(ComingSoonContext);
  if (!ctx) {
    throw new Error("useComingSoon must be used within ComingSoonProvider");
  }
  return ctx;
}

const overlayStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "1rem",
};

const backdropStyle: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  border: "none",
  background: "rgba(15, 23, 42, 0.45)",
  cursor: "pointer",
};

const panelStyle: React.CSSProperties = {
  position: "relative",
  zIndex: 1,
  width: "100%",
  maxWidth: "24rem",
  borderRadius: "1rem",
  border: "1px solid var(--border)",
  background: "var(--surface)",
  padding: "1.5rem",
  boxShadow: "0 12px 40px rgba(15, 23, 42, 0.18)",
};

function ComingSoonDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      style={overlayStyle}
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
    >
      <button
        type="button"
        style={backdropStyle}
        aria-label="Закрыть"
        onClick={onClose}
      />
      <div style={panelStyle}>
        <h2
          id="coming-soon-title"
          style={{
            margin: 0,
            fontSize: "1.125rem",
            fontWeight: 600,
            color: "var(--foreground)",
          }}
        >
          Страница в разработке
        </h2>
        <p
          style={{
            margin: "0.5rem 0 0",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            color: "var(--muted)",
          }}
        >
          Этот раздел скоро появится. Пока можно пользоваться дашбордом и целями.
        </p>
        <Button
          onClick={onClose}
          style={{
            marginTop: "1.25rem",
            width: "100%",
            paddingLeft: "1.25rem",
            paddingRight: "1.25rem",
            height: "2.75rem",
          }}
        >
          Понятно
        </Button>
      </div>
    </div>,
    document.body
  );
}

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <ComingSoonContext.Provider value={{ openComingSoon: () => setOpen(true) }}>
      {children}
      <ComingSoonDialog open={open} onClose={() => setOpen(false)} />
    </ComingSoonContext.Provider>
  );
}
