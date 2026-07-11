"use client";

import { useState, useEffect, useCallback } from "react";
import { Wallpaper } from "@/types";

export function WallpaperBackground() {
  const [wallpaper, setWallpaper] = useState<Wallpaper | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  const fetchWallpaper = useCallback(async () => {
    try {
      const res = await fetch("/api/wallpaper-active", { cache: "no-store" });
      const data = await res.json();
      if (data.wallpaper) {
        setWallpaper(data.wallpaper);
        setImageLoaded(false);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => setImageLoaded(true);
        img.onerror = () => {
          console.error("壁纸图片加载失败:", data.wallpaper.url);
          setWallpaper(null);
        };
        img.src = data.wallpaper.url;
      } else {
        setWallpaper(null);
        setImageLoaded(false);
      }
    } catch (error) {
      console.error("获取壁纸失败:", error);
    }
  }, []);

  useEffect(() => {
    fetchWallpaper();
  }, [fetchWallpaper]);

  // 监听壁纸变更事件，收到通知后重新获取
  useEffect(() => {
    const handleWallpaperChanged = () => {
      fetchWallpaper();
    };
    window.addEventListener("wallpaper-changed", handleWallpaperChanged);
    return () => {
      window.removeEventListener("wallpaper-changed", handleWallpaperChanged);
    };
  }, [fetchWallpaper]);

  if (!wallpaper || !imageLoaded) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000"
        style={{ backgroundImage: `url(${wallpaper.url})` }}
      />
    </div>
  );
}
