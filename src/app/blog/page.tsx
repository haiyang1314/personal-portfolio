import { Metadata } from "next";
import { dataService } from "@/lib/data";
import { BlogList } from "@/components/sections/blog-list";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "博客 - 紫阳作品集",
  description: "阅读紫阳的技术博客文章和思考",
};

export default async function BlogPage() {
  const blogs = await dataService.getPublishedBlogs();

  return <BlogList blogs={blogs} />;
}
