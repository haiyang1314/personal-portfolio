import { Metadata } from "next";
import { About } from "@/components/sections/about";
import { Skills } from "@/components/sections/skills";
import { dataService } from "@/lib/data";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "关于我 - 紫阳作品集",
  description: "了解紫阳的技术背景、专业技能和职业经历",
};

export default async function AboutPage() {
  const about = await dataService.getAbout();

  return (
    <>
      <About about={about} />
      <Skills about={about} />
    </>
  );
}