"use client";

import * as React from "react";
import { Mail, MessageSquare, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { Reveal, SectionHeading } from "./reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const details = [
  { icon: Mail, label: "Email", value: "hello@finflow.studio" },
  { icon: MessageSquare, label: "Live chat", value: "Mon–Fri, 9am–6pm" },
  { icon: MapPin, label: "Studio", value: "Remote · Everywhere" },
];

export function Contact() {
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    setLoading(false);
    toast.success("Message sent!", {
      description: "This is a demo form — no message was actually sent.",
    });
    (e.target as HTMLFormElement).reset();
  }

  return (
    <section id="contact" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Get in touch"
          title={
            <>
              Let&apos;s <span className="gradient-text">talk</span>
            </>
          }
          description="Questions, feedback, or ideas? Drop us a note — we'd love to hear from you."
        />

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-5">
          <Reveal className="lg:col-span-2">
            <div className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-accent/5 p-8">
              <div>
                <h3 className="text-xl font-semibold">Reach the studio</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  We usually reply within a day. This contact block is part of
                  the demo and does not send real messages.
                </p>
              </div>
              <div className="space-y-5">
                {details.map((d) => (
                  <div key={d.label} className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-background/60 text-primary">
                      <d.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-xs text-muted-foreground">
                        {d.label}
                      </div>
                      <div className="text-sm font-medium">{d.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-3">
            <form
              onSubmit={onSubmit}
              className="rounded-2xl border border-border bg-card p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="c-name" className="mb-1.5 block">
                    Name
                  </Label>
                  <Input id="c-name" required placeholder="Ada Lovelace" />
                </div>
                <div>
                  <Label htmlFor="c-email" className="mb-1.5 block">
                    Email
                  </Label>
                  <Input
                    id="c-email"
                    type="email"
                    required
                    placeholder="ada@example.com"
                  />
                </div>
              </div>
              <div className="mt-5">
                <Label htmlFor="c-subject" className="mb-1.5 block">
                  Subject
                </Label>
                <Input id="c-subject" placeholder="How can we help?" />
              </div>
              <div className="mt-5">
                <Label htmlFor="c-message" className="mb-1.5 block">
                  Message
                </Label>
                <Textarea
                  id="c-message"
                  required
                  rows={5}
                  placeholder="Tell us what's on your mind…"
                />
              </div>
              <Button
                type="submit"
                variant="gradient"
                size="lg"
                className="mt-6 w-full sm:w-auto"
                disabled={loading}
              >
                {loading ? "Sending…" : "Send message"}
                {!loading && <Send className="h-4 w-4" />}
              </Button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
