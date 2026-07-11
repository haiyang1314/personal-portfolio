"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { RefreshCw, Quote as QuoteIcon } from "lucide-react";

export function Quote() {
  const [quote, setQuote] = useState<{ content: string; source: string } | null>(null);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchQuote = useCallback(async () => {
    setLoading(true);
    setDisplayedText("");
    setIsTyping(false);
    try {
      const res = await fetch("/api/quote");
      const data = await res.json();
      if (data.success) {
        const decode = (s: string) => {
          const el = document.createElement("textarea");
          el.innerHTML = s;
          return el.value;
        };
        setQuote({ content: decode(data.quote.content), source: data.quote.source });
      }
    } catch {
      // 静默失败
    } finally {
      setLoading(false);
    }
  }, []);

  // 打字机效果
  useEffect(() => {
    if (!quote || loading) return;

    let index = 0;
    const text = quote.content;
    setDisplayedText("");
    setIsTyping(true);

    const typeChar = () => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
        timerRef.current = setTimeout(typeChar, 80);
      } else {
        setIsTyping(false);
      }
    };

    timerRef.current = setTimeout(typeChar, 100);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [quote, loading]);

  // 5 分钟自动刷新
  useEffect(() => {
    refreshTimerRef.current = setInterval(() => {
      fetchQuote();
    }, 5 * 60 * 1000);

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    };
  }, [fetchQuote]);

  // 首次加载
  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  // 点击刷新
  const handleClick = () => {
    if (isTyping) return;
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    fetchQuote().then(() => {
      refreshTimerRef.current = setInterval(fetchQuote, 5 * 60 * 1000);
    });
  };

  // 右键复制
  const handleContextMenu = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!quote) return;

    const textToCopy = quote.source ? `"${quote.content}" — ${quote.source}` : quote.content;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 静默失败
    }
  };

  return (
    <ScrollReveal>
      <div
        className="relative p-5 sm:p-6 md:p-8 rounded-xl glass overflow-hidden border border-white/20 dark:border-white/10 cursor-pointer select-none"
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        title="点击刷新 | 右键复制"
      >
        <QuoteIcon className="absolute top-3 left-3 sm:top-4 sm:left-4 h-6 w-6 sm:h-8 sm:w-8 text-foreground/20 dark:text-muted-foreground/20" />

        {/* 复制提示 */}
        {copied && (
          <div className="absolute top-2 right-2 px-2 py-1 rounded bg-foreground/80 text-background text-xs">
            已复制
          </div>
        )}

        <div className="pl-6 sm:pl-8 min-h-[4rem]">
          {loading ? (
            <div className="flex items-center py-4">
              <RefreshCw className="h-4 w-4 sm:h-5 sm:w-5 animate-spin text-foreground/60 dark:text-muted-foreground" />
            </div>
          ) : quote ? (
            <>
              <p className="text-sm sm:text-base md:text-lg italic text-foreground/80 dark:text-muted-foreground mb-2 text-left text-shadow">
                {displayedText}
                {isTyping && <span className="animate-pulse">|</span>}
              </p>
              <p className={`text-xs sm:text-sm text-foreground/50 dark:text-muted-foreground/70 transition-opacity duration-500 text-right text-shadow ${isTyping ? "opacity-0" : "opacity-100"}`}>
                — {quote.source}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </ScrollReveal>
  );
}
