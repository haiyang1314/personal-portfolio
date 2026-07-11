"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { logger } from "@/lib/logger";

interface VisitorContextValue {
  visitorName: string | null;
  isLoaded: boolean;
  setVisitorName: (name: string) => void;
  clearVisitorName: () => void;
}

const VisitorContext = createContext<VisitorContextValue | null>(null);

const STORAGE_KEY = "portfolio-visitor-name";

export function VisitorProvider({ children }: { children: ReactNode }) {
  const [visitorName, setVisitorNameState] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setVisitorNameState(stored);
    setIsLoaded(true);
    logger.info("Visitor", stored ? `已识别访客: ${stored}` : "新访客，等待输入姓名");
  }, []);

  const setVisitorName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    localStorage.setItem(STORAGE_KEY, trimmed);
    setVisitorNameState(trimmed);
    logger.info("Visitor", `访客输入姓名: "${trimmed}"`);

    fetch("/api/visitor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: trimmed }),
    }).catch(() => {
      logger.warn("Visitor", "设置访客 cookie 失败");
    });
  }, []);

  const clearVisitorName = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setVisitorNameState(null);
    logger.info("Visitor", "访客姓名已清除");

    fetch("/api/visitor", { method: "DELETE" }).catch(() => {
      logger.warn("Visitor", "清除访客 cookie 失败");
    });
  }, []);

  return (
    <VisitorContext.Provider value={{ visitorName, isLoaded, setVisitorName, clearVisitorName }}>
      {children}
    </VisitorContext.Provider>
  );
}

export function useVisitor(): VisitorContextValue {
  const ctx = useContext(VisitorContext);
  if (!ctx) throw new Error("useVisitor must be used within VisitorProvider");
  return ctx;
}
