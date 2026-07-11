"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Cloud, Sun, CloudRain, CloudSnow, Wind, MapPin } from "lucide-react";

interface WeatherData {
  city: string;
  weather1: string;
  weather2: string;
  wd1: string;
  wd2: string;
  winddirection1: string;
  windleve1: string;
  weather1img: string;
}

export function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const res = await fetch("/api/weather");
        const data = await res.json();
        if (data.success) {
          setWeather(data.weather);
        }
      } catch {
        // 静默失败
      } finally {
        setLoading(false);
      }
    }
    fetchWeather();
  }, []);

  const getWeatherIcon = (weather: string) => {
    if (weather.includes("雨")) return <CloudRain className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />;
    if (weather.includes("雪")) return <CloudSnow className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />;
    if (weather.includes("晴")) return <Sun className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-500" />;
    if (weather.includes("风")) return <Wind className="h-6 w-6 sm:h-8 sm:w-8 text-cyan-500" />;
    return <Cloud className="h-6 w-6 sm:h-8 sm:w-8 text-gray-500" />;
  };

  if (loading) {
    return (
      <ScrollReveal>
        <Card className="glass border-white/20 dark:border-white/10 overflow-hidden">
          <CardContent className="p-5 sm:p-6">
            <div className="animate-pulse flex items-center gap-3 sm:gap-4">
              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-foreground/10 dark:bg-muted rounded" />
              <div className="space-y-2">
                <div className="h-4 w-20 sm:w-24 bg-foreground/10 dark:bg-muted rounded" />
                <div className="h-3 w-28 sm:w-32 bg-foreground/10 dark:bg-muted rounded" />
              </div>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>
    );
  }

  if (!weather) return null;

  return (
    <ScrollReveal>
      <Card className="glass border-white/20 dark:border-white/10 overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              {getWeatherIcon(weather.weather1)}
              <div>
                <p className="text-sm sm:text-base text-foreground/60 dark:text-muted-foreground flex items-center gap-1 text-shadow">
                  <MapPin className="h-3 w-3" />
                  {weather.city}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-foreground text-shadow">{weather.wd1}°</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm sm:text-base text-foreground/80 dark:text-foreground text-shadow">
                {weather.weather1}
              </p>
              <p className="text-sm sm:text-base text-foreground/60 dark:text-muted-foreground text-shadow">
                {weather.winddirection1} {weather.windleve1}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </ScrollReveal>
  );
}
