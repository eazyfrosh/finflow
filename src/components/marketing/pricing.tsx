"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal, SectionHeading } from "./reveal";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    description: "For trying things out and light demos.",
    features: [
      "3 saved projects",
      "All 6 document types",
      "PNG export",
      "2 themes",
      "Community support",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    monthly: 12,
    yearly: 9,
    description: "For designers and developers who ship.",
    features: [
      "Unlimited projects",
      "PNG + PDF export",
      "All themes & custom colors",
      "Logo upload & QR codes",
      "Folders & favorites",
      "Priority support",
    ],
    cta: "Go Pro",
    highlight: true,
  },
  {
    name: "Business",
    monthly: 39,
    yearly: 32,
    description: "For teams and educational institutions.",
    features: [
      "Everything in Pro",
      "Team workspaces",
      "Admin panel & analytics",
      "Bulk export",
      "Custom branding",
      "Dedicated support",
    ],
    cta: "Contact sales",
    highlight: false,
  },
];

export function Pricing() {
  const [yearly, setYearly] = React.useState(true);
  return (
    <section id="pricing" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Simple pricing"
          title={
            <>
              Pricing that <span className="gradient-text">scales with you</span>
            </>
          }
          description="Start free forever. Upgrade when you need more power. Prices are illustrative for this demo app."
        />

        <Reveal>
          <div className="mt-8 flex items-center justify-center gap-3">
            <span
              className={cn(
                "text-sm font-medium",
                !yearly ? "text-foreground" : "text-muted-foreground",
              )}
            >
              Monthly
            </span>
            <Switch checked={yearly} onCheckedChange={setYearly} />
            <span
              className={cn(
                "text-sm font-medium",
                yearly ? "text-foreground" : "text-muted-foreground",
              )}
            >
              Yearly
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Save 25%
            </span>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan, i) => (
            <Reveal key={plan.name} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -6 }}
                className={cn(
                  "relative flex h-full flex-col rounded-3xl border p-8",
                  plan.highlight
                    ? "border-primary/50 bg-gradient-to-b from-primary/[0.08] to-transparent shadow-2xl shadow-primary/10"
                    : "border-border bg-card",
                )}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-primary to-accent px-3 py-1 text-xs font-semibold text-white shadow-lg">
                      <Sparkles className="h-3 w-3" /> Most popular
                    </span>
                  </div>
                )}
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {plan.description}
                </p>
                <div className="mt-6 flex items-end gap-1">
                  <span className="font-display text-4xl font-extrabold">
                    ${yearly ? plan.yearly : plan.monthly}
                  </span>
                  <span className="mb-1 text-sm text-muted-foreground">
                    /mo
                  </span>
                </div>
                <Button
                  variant={plan.highlight ? "gradient" : "outline"}
                  className="mt-6 w-full"
                  asChild
                >
                  <Link href="/register">{plan.cta}</Link>
                </Button>
                <ul className="mt-8 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <Check className="h-3 w-3 text-primary" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
