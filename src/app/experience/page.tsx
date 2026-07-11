import { Metadata } from "next";
import { Timeline } from "@/components/sections/timeline";
import { dataService } from "@/lib/data";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "个人经历 - 紫阳作品集",
  description: "查看紫阳的职业经历和成长历程",
};

export default async function ExperiencePage() {
  const timeline = await dataService.getTimeline();

  return <Timeline timeline={timeline} />;
}