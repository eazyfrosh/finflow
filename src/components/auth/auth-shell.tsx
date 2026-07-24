"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, Star } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AuroraBackground } from "@/components/marketing/aurora-background";
import { DocumentPreview } from "@/components/document/document-preview";
import { createDefaultDocument } from "@/lib/document-defaults";
import { DOCUMENT_THEMES } from "@/lib/constants";

const previewDoc = {
  ...createDefaultDocument("crypto-transfer"),
  theme: DOCUMENT_THEMES[5],
  accentColor: DOCUMENT_THEMES[5].accent,
  brandName: "OrbitVault",
};

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen">
      <AuroraBackground />

      {/* Left: form */}
      <div className="flex w-full flex-col justify-center px-6 py-12 sm:px-12 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mt-10"
          >
            <h1 className="font-display text-3xl font-bold tracking-tight">
              {title}
            </h1>
            <p className="mt-2 text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </motion.div>
          <p className="mt-10 text-center text-xs text-muted-foreground">
            By continuing you agree this app is for fictional, demo, and
            educational use only.
          </p>
        </div>
      </div>

      {/* Right: showcase */}
      <div className="relative hidden overflow-hidden lg:flex lg:w-1/2 lg:items-center lg:justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="relative z-10 flex flex-col items-center px-12 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
          >
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <DocumentPreview data={previewDoc} />
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-10 max-w-sm"
          >
            <div className="mb-3 flex justify-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <p className="text-lg font-medium text-balance">
              &ldquo;The fastest way to create beautiful, clearly-fictional
              fintech mockups I&apos;ve ever used.&rdquo;
            </p>
            <div className="mt-6 flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-500" /> 100%
                fictional
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" /> 12k+ creators
              </span>
            </div>
          </motion.div>
        </div>
        <Link
          href="/"
          className="absolute bottom-8 right-8 text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}
