"use client";

import {
  Wand2,
  Palette,
  Download,
  Eye,
  FolderKanban,
  QrCode,
  Moon,
  Gauge,
  ShieldCheck,
} from "lucide-react";
import { Reveal, SectionHeading } from "./reveal";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Eye,
    title: "Real-time preview",
    desc: "Every keystroke updates your document instantly — what you see is exactly what you export.",
    gradient: "from-violet-500 to-indigo-500",
    span: "lg:col-span-2",
  },
  {
    icon: Palette,
    title: "Themes & custom colors",
    desc: "Six curated themes plus full color and typography control.",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: Download,
    title: "PNG & PDF export",
    desc: "One-click, high-resolution export ready to share.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: QrCode,
    title: "QR codes & logos",
    desc: "Add scannable QR codes and upload your own fictional brand logo.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: FolderKanban,
    title: "Project management",
    desc: "Save, duplicate, rename, favorite and organize into folders.",
    gradient: "from-sky-500 to-cyan-500",
    span: "lg:col-span-2",
  },
  {
    icon: Wand2,
    title: "Six document types",
    desc: "Payments, crypto transfers, wallet receipts, invoices, deposits & withdrawals.",
    gradient: "from-fuchsia-500 to-purple-500",
  },
  {
    icon: Moon,
    title: "Dark & light mode",
    desc: "A polished experience in any lighting.",
    gradient: "from-slate-600 to-slate-800",
  },
  {
    icon: Gauge,
    title: "Fast & responsive",
    desc: "Built on Next.js 15 — instant loads on any device.",
    gradient: "from-lime-500 to-green-500",
  },
  {
    icon: ShieldCheck,
    title: "Fictional by design",
    desc: "Every template is watermarked for demos & education only.",
    gradient: "from-blue-500 to-indigo-500",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Everything you need"
          title={
            <>
              A complete studio for{" "}
              <span className="gradient-text">fictional finance</span>
            </>
          }
          description="From first draft to polished export — FinFlow Studio gives you professional tools without the complexity."
        />

        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.06} className={cn(f.span)}>
              <div className="group card-hover relative h-full overflow-hidden rounded-2xl border border-border bg-card p-6">
                <div
                  className={cn(
                    "mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg",
                    f.gradient,
                  )}
                >
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {f.desc}
                </p>
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/5 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
