"use client";

import { Star } from "lucide-react";
import { Reveal, SectionHeading } from "./reveal";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { initials } from "@/lib/utils";

const testimonials = [
  {
    name: "Sofia Marchetti",
    role: "Product Designer, Lumen",
    quote:
      "FinFlow Studio is my go-to for filling fintech mockups with realistic-looking (but clearly fictional) data. The live preview is buttery smooth.",
  },
  {
    name: "Daniel Osei",
    role: "Front-end Engineer",
    quote:
      "I use it to generate test fixtures for our receipt components. Export to PNG and PDF just works. Huge time saver.",
  },
  {
    name: "Yuki Tanaka",
    role: "UX Researcher",
    quote:
      "Perfect for usability studies — I can spin up believable demo screens without touching any real financial service.",
  },
  {
    name: "Amara Nwosu",
    role: "Design Lecturer",
    quote:
      "My students learn document design with it. The fictional watermark keeps everything ethical and clear.",
  },
  {
    name: "Lucas Bennett",
    role: "Startup Founder",
    quote:
      "We prototyped our entire onboarding flow with FinFlow mock receipts before writing a line of backend.",
  },
  {
    name: "Priya Sharma",
    role: "QA Lead",
    quote:
      "The variety of themes and document types makes edge-case testing so much easier. Beautifully built.",
  },
];

export function Testimonials() {
  return (
    <section className="relative overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Loved by makers"
          title={
            <>
              Trusted for demos by{" "}
              <span className="gradient-text">designers & builders</span>
            </>
          }
          description="Fictional data, real appreciation. Here's what people say about creating with FinFlow Studio."
        />

        <div className="mt-14 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i % 3) * 0.05}>
              <figure className="mb-4 break-inside-avoid rounded-2xl border border-border bg-card p-6 card-hover">
                <div className="mb-3 flex gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="text-sm leading-relaxed text-foreground/90">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback>{initials(t.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.role}
                    </div>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
