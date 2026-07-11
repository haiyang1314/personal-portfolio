import { Metadata } from "next";
import { Projects } from "@/components/sections/projects";
import { dataService } from "@/lib/data";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "项目展示 - 紫阳作品集",
  description: "查看紫阳的项目作品和技术实践",
};

export default async function ProjectsPage() {
  const projects = await dataService.getProjects();

  return <Projects projects={projects} />;
}