"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { MyTemplates } from "@/components/editor/my-templates";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DocumentPreview } from "@/components/document/document-preview";
import { createDefaultDocument, PRESET_SAMPLES } from "@/lib/document-defaults";
import { DOCUMENT_TYPES, DOCUMENT_THEMES } from "@/lib/constants";
import type { DocumentType } from "@/lib/types";
import { cn } from "@/lib/utils";

const templates = DOCUMENT_TYPES.flatMap((meta, i) =>
  DOCUMENT_THEMES.slice(0, 3).map((theme, j) => {
    const base = createDefaultDocument(meta.type);
    return {
      id: `${meta.type}-${theme.id}`,
      type: meta.type,
      themeId: theme.id,
      label: `${meta.label} · ${theme.name}`,
      meta,
      data: {
        ...base,
        ...PRESET_SAMPLES[meta.type],
        documentType: meta.type,
        theme,
        accentColor: theme.accent,
      },
      pro: (i + j) % 4 === 3,
    };
  }),
);

const categories = ["All", ...DOCUMENT_TYPES.map((d) => d.short)];

export default function TemplatesPage() {
  const router = useRouter();
  const [category, setCategory] = React.useState("All");

  const filtered = templates.filter(
    (t) => category === "All" || t.meta.short === category,
  );

  function useTemplate(type: DocumentType, themeId: string) {
    router.push(`/dashboard/generator?type=${type}&theme=${themeId}`);
  }

  return (
    <div>
      <PageHeader
        title="Templates"
        description="Start from a professionally designed, fully-fictional template."
      />

      <MyTemplates />

      <div className="mb-4">
        <h2 className="font-display text-xl font-bold">Starter Templates</h2>
        <p className="text-sm text-muted-foreground">
          Pre-built document designs for the generator.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              category === c
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:border-primary/40",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: (i % 6) * 0.04 }}
            className="group overflow-hidden rounded-2xl border border-border bg-card card-hover"
          >
            <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br from-muted/50 to-muted/10 p-4">
              <div className="scale-[0.7] transition-transform group-hover:scale-[0.74]">
                <DocumentPreview data={t.data} />
              </div>
              {t.pro && (
                <Badge variant="default" className="absolute right-3 top-3">
                  <Sparkles className="h-3 w-3" /> Pro
                </Badge>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                <Button
                  variant="gradient"
                  onClick={() => useTemplate(t.type, t.themeId)}
                >
                  <Plus className="h-4 w-4" /> Use template
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4">
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br text-white",
                  t.meta.gradient,
                )}
              >
                <t.meta.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{t.meta.label}</p>
                <p className="text-xs capitalize text-muted-foreground">
                  {t.themeId} theme
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
