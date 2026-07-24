"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { DocumentPreview } from "@/components/document/document-preview";
import { Reveal, SectionHeading } from "./reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { createDefaultDocument } from "@/lib/document-defaults";
import { DOCUMENT_TYPES, DOCUMENT_THEMES, CURRENCIES } from "@/lib/constants";
import type { DocumentData, DocumentType } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LivePreview() {
  const [data, setData] = React.useState<DocumentData>(() =>
    createDefaultDocument("payment-confirmation"),
  );

  const update = <K extends keyof DocumentData>(
    key: K,
    value: DocumentData[K],
  ) => setData((prev) => ({ ...prev, [key]: value }));

  return (
    <section id="live-preview" className="relative overflow-hidden py-24">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-primary/[0.03] to-transparent" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Interactive demo"
          title={
            <>
              Try it right here, <span className="gradient-text">no signup</span>
            </>
          }
          description="Edit the fields and watch the preview update in real time. This is the same engine that powers the full studio."
        />

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="glass-strong rounded-2xl p-6">
              <div className="space-y-5">
                <div>
                  <Label className="mb-2 block">Document type</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {DOCUMENT_TYPES.map((d) => (
                      <button
                        key={d.type}
                        onClick={() => {
                          update("documentType", d.type as DocumentType);
                        }}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center text-[11px] font-medium transition-all",
                          data.documentType === d.type
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border hover:border-primary/40",
                        )}
                      >
                        <d.icon className="h-4 w-4" />
                        {d.short}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lp-brand" className="mb-1.5 block">
                      Brand name
                    </Label>
                    <Input
                      id="lp-brand"
                      value={data.brandName}
                      onChange={(e) => update("brandName", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lp-sender" className="mb-1.5 block">
                      Sender
                    </Label>
                    <Input
                      id="lp-sender"
                      value={data.senderName}
                      onChange={(e) => update("senderName", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lp-amount" className="mb-1.5 block">
                      Amount
                    </Label>
                    <Input
                      id="lp-amount"
                      value={data.amount}
                      onChange={(e) => update("amount", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="lp-currency" className="mb-1.5 block">
                      Currency
                    </Label>
                    <Select
                      id="lp-currency"
                      value={data.currency}
                      onChange={(e) => update("currency", e.target.value)}
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Theme</Label>
                  <div className="flex flex-wrap gap-2">
                    {DOCUMENT_THEMES.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          update("theme", t);
                          update("accentColor", t.accent);
                        }}
                        aria-label={t.name}
                        className={cn(
                          "h-9 w-9 rounded-full border-2 transition-transform hover:scale-110",
                          data.theme.id === t.id
                            ? "border-foreground ring-2 ring-primary ring-offset-2 ring-offset-background"
                            : "border-white/40",
                        )}
                        style={{
                          background: `linear-gradient(135deg, ${t.primary}, ${t.accent})`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <Button variant="gradient" className="w-full" asChild>
                  <Link href="/register">
                    Unlock the full editor <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <motion.div
              key={data.theme.id + data.documentType}
              initial={{ opacity: 0.6, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="flex items-center justify-center"
            >
              <DocumentPreview data={data} />
            </motion.div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
