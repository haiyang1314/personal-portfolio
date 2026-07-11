import { Metadata } from "next";
import nextDynamic from "next/dynamic";
import { Hero } from "@/components/sections/hero";
import { WeatherWidget } from "@/components/sections/weather-widget";
import { dataService } from "@/lib/data";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "紫阳作品集 - 全栈开发工程师",
  description: "紫阳的个人作品集网站，展示项目作品和技术专长",
};

const Quote = nextDynamic(
  () => import("@/components/sections/quote").then((m) => m.Quote),
  {
    ssr: false,
    loading: () => <div className="h-32" />,
  }
);

export default async function Home() {
  const about = await dataService.getAbout();

  return (
    <>
      <Hero about={about} />

      {/* 天气 & 一言 - 与英雄区保持间距 */}
      <section className="container py-6 sm:py-8 md:py-12 mt-8 sm:mt-12 md:mt-20 pb-24 md:pb-12">
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2 px-4">
          <WeatherWidget />
          <Quote />
        </div>
      </section>
    </>
  );
}
