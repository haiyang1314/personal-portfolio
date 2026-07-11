"use client";

import { useState, useRef, useEffect } from "react";
import { useVisitor } from "@/contexts/visitor-context";
import { logger } from "@/lib/logger";

export function VisitorGuard({ children }: { children: React.ReactNode }) {
  const { visitorName, isLoaded, setVisitorName } = useVisitor();
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLoaded && !visitorName) {
      inputRef.current?.focus();
      logger.debug("VisitorGuard", "姓名输入框已获得焦点");
    }
  }, [isLoaded, visitorName]);

  if (!isLoaded) {
    return <div className="min-h-screen" />;
  }

  if (!visitorName) {
    const handleSubmit = () => {
      const trimmed = inputValue.trim();
      if (!trimmed) {
        inputRef.current?.focus();
        logger.debug("VisitorGuard", "姓名为空，拒绝提交");
        return;
      }
      setVisitorName(trimmed);
      logger.info("VisitorGuard", `访客 "${trimmed}" 通过验证`);
    };

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          className="w-64 border-b-2 border-border bg-transparent px-1 py-3 text-center text-2xl font-light outline-none transition-colors focus:border-primary placeholder:opacity-0"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    );
  }

  return <>{children}</>;
}
