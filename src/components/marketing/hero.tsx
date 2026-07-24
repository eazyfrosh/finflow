"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Play, Sparkles, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuroraBackground } from "./aurora-background";
import { DocumentPreview } from "@/components/document/document-preview";
import { createDefaultDocument } from "@/lib/document-defaults";
import { DOCUMENT_THEMES } from "@/lib/constants";

const heroDoc = {
  ...createDefaultDocument("payment-confirmation"),
  theme: DOCUMENT_THEMES[0],
  brandName: "Nimbus Pay",
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
      <AuroraBackground />
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1.5 text-xs font-medium backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            For UI/UX demos, testing &amp; education
          </motion.div>

          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-6xl"
          >
            Design fictional{" "}
            <span className="gradient-text">fintech documents</span> in minutes
          </motion.h1>

          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground text-balance"
          >
            FinFlow Studio is a premium generator for payment confirmations,
            crypto receipts, invoices and more — with a real-time preview,
            beautiful themes, and one-click PNG &amp; PDF export.
          </motion.p>

          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Button variant="gradient" size="lg" asChild>
              <Link href="/register">
                Start creating free <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="#live-preview">
                <Play className="h-4 w-4" /> Try the live demo
              </Link>
            </Button>
          </motion.div>

          <motion.div
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="mt-8 flex items-center gap-6 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              100% fictional data
            </div>
            <div className="flex items-center gap-2">
              <span className="flex -space-x-2">
                {["#6366f1", "#22d3ee", "#ec4899", "#10b981"].map((c) => (
                  <span
                    key={c}
                    className="h-6 w-6 rounded-full border-2 border-background"
                    style={{ background: c }}
                  />
                ))}
              </span>
              12k+ creators
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl" />
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <DocumentPreview data={heroDoc} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
