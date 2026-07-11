"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Sidebar } from "@/components/admin/sidebar";
import { ProfileForm } from "@/components/admin/profile-form";
import { ProjectsTable } from "@/components/admin/projects-table";
import { TimelineTable } from "@/components/admin/timeline-table";
import { WallpapersTable } from "@/components/admin/wallpapers-table";
import { BlogsTable } from "@/components/admin/blogs-table";
import { SocialForm } from "@/components/admin/social-form";
import { MessagesTable } from "@/components/admin/messages-table";
import { VisitStats } from "@/components/admin/visit-stats";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("profile");
  const router = useRouter();

  useEffect(() => {
    // 检查登录状态：/api/auth/check 是专门的鉴权接口（GET /api/about 是公开的，不能用来判断登录态）
    fetch("/api/auth/check")
      .then((res) => res.json())
      .then((data) => {
        if (!data.authenticated) router.push("/admin");
      })
      .catch(() => {
        router.push("/admin");
      });
  }, [router]);

  return (
    <div className="container pt-10
     sm:pt-28 pb-32 md:pb-8 px-4">
      <div className="flex flex-col md:flex-row gap-4 sm:gap-8">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <div className="flex-1 min-w-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="profile">
              <ProfileForm />
            </TabsContent>
            <TabsContent value="projects">
              <ProjectsTable />
            </TabsContent>
            <TabsContent value="timeline">
              <TimelineTable />
            </TabsContent>
            <TabsContent value="wallpapers">
              <WallpapersTable />
            </TabsContent>
            <TabsContent value="blogs">
              <BlogsTable />
            </TabsContent>
            <TabsContent value="social">
              <SocialForm />
            </TabsContent>
            <TabsContent value="messages">
              <MessagesTable />
            </TabsContent>
            <TabsContent value="stats">
              <VisitStats />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
