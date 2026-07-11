"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    // 不记录管理员页面的访问
    if (pathname.startsWith("/admin")) return;

    const trackVisit = async () => {
      try {
        await fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ path: pathname }),
        });
      } catch {
        // 静默失败
      }
    };

    trackVisit();
  }, [pathname]);

  return null;
}
