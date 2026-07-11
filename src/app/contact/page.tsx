import { Metadata } from "next";
import { Contact } from "@/components/sections/contact";

export const metadata: Metadata = {
  title: "联系我 - 紫阳作品集",
  description: "与紫阳取得联系，讨论合作机会或技术问题",
};

export default function ContactPage() {
  return <Contact />;
}