"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./reveal";
import { Button } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="relative py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-primary/20 bg-gradient-to-br from-primary via-violet-600 to-accent p-12 text-center sm:p-16">
            <div className="pointer-events-none absolute inset-0 noise-bg opacity-20" />
            <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold text-white text-balance sm:text-5xl">
                Ready to design your first fictional document?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-white/85 text-balance">
                Join thousands of designers and developers using FinFlow Studio
                for beautiful, ethical demos.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  size="xl"
                  className="bg-white text-primary hover:bg-white/90"
                  asChild
                >
                  <Link href="/register">
                    Get started free <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="xl"
                  variant="glass"
                  className="border-white/30 text-white hover:bg-white/10"
                  asChild
                >
                  <Link href="/login">Sign in</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
