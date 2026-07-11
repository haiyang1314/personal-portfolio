"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Send } from "lucide-react";

export function Contact() {
  const [formState, setFormState] = useState({ name: "", contact: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSubmitted(false);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "发送失败");
      }

      setSubmitted(true);
      setFormState({ name: "", contact: "", message: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "发送失败，请重试");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="container py-8 sm:py-12 md:py-20 pb-24 md:pb-12">
      <div className="px-4">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6 sm:mb-8 text-gray-900 dark:text-white">联系我</h2>
        </ScrollReveal>

        <div className="max-w-xl mx-auto">
          <ScrollReveal>
            <Card className="glass overflow-hidden">
              <CardHeader className="p-5 sm:p-6">
                <CardTitle className="text-xl sm:text-2xl text-gray-900 dark:text-white text-shadow">发送消息</CardTitle>
                <CardDescription className="text-sm sm:text-base text-gray-700 dark:text-gray-200 text-shadow">
                  有任何问题或合作意向，欢迎联系我
                </CardDescription>
              </CardHeader>
              <CardContent className="p-5 sm:p-6 pt-0 sm:pt-0">
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  <div className="space-y-2 sm:space-y-2.5">
                    <Label htmlFor="name" className="text-sm sm:text-base">姓名</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="请输入你的姓名"
                      required
                    />
                  </div>
                  <div className="space-y-2 sm:space-y-2.5">
                    <Label htmlFor="contact" className="text-sm sm:text-base">联系方式</Label>
                    <Input
                      id="contact"
                      name="contact"
                      value={formState.contact}
                      onChange={handleChange}
                      placeholder="手机号或邮箱"
                      required
                    />
                  </div>
                  <div className="space-y-2 sm:space-y-2.5">
                    <Label htmlFor="message" className="text-sm sm:text-base">消息</Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formState.message}
                      onChange={handleChange}
                      placeholder="请输入你想说的话..."
                      rows={4}
                      required
                    />
                  </div>
                  {error && <p className="text-sm sm:text-base text-destructive" role="alert">{error}</p>}
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      "发送中..."
                    ) : submitted ? (
                      "已发送!"
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        发送消息
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
