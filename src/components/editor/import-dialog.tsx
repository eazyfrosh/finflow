"use client";

import * as React from "react";
import {
  UploadCloud,
  Sparkles,
  ScanLine,
  Type,
  Palette,
  Loader2,
  FileWarning,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { fileToImage, ACCEPTED_IMPORT_TYPES } from "@/lib/editor/file-to-image";
import {
  buildTemplateFromImage,
  type ImportProgress,
} from "@/lib/editor/import-template";
import type { EditorDoc } from "@/lib/editor/types";
import { cn } from "@/lib/utils";

const stages = [
  { key: "analyzing", label: "Detecting layout", icon: ScanLine },
  { key: "ocr", label: "Reading text (OCR)", icon: Type },
  { key: "building", label: "Rebuilding elements", icon: Palette },
] as const;

export function ImportDialog({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: (doc: EditorDoc, name: string) => void;
}) {
  const [progress, setProgress] = React.useState<ImportProgress | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const busy = progress !== null && progress.stage !== "done";

  async function handleFile(file: File) {
    setError(null);
    if (file.size > 15 * 1024 * 1024) {
      setError("File too large. Please use a file under 15MB.");
      return;
    }
    try {
      setProgress({ stage: "analyzing", message: "Preparing file…", progress: 0.04 });
      const imageSrc = await fileToImage(file);
      const doc = await buildTemplateFromImage(imageSrc, (p) => setProgress(p));
      const detected = doc.elements.length;
      const name = file.name.replace(/\.[^.]+$/, "") || "Imported template";
      toast.success("Template imported", {
        description: `Reconstructed ${detected} editable element${detected === 1 ? "" : "s"}.`,
      });
      setProgress(null);
      onImported(doc, name);
      onOpenChange(false);
    } catch (e) {
      setProgress(null);
      const msg =
        e instanceof Error ? e.message : "Could not process that file.";
      setError(
        msg.includes("worker") || msg.includes("pdf")
          ? "Couldn't read that PDF. Try exporting it as a PNG or JPG and importing that instead."
          : "Something went wrong while importing. Please try another file.",
      );
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> AI Import Template
          </DialogTitle>
          <DialogDescription>
            Upload an image or PDF of a fictional document you own or have
            permission to use. We&apos;ll reconstruct it into a fully editable
            template.
          </DialogDescription>
        </DialogHeader>

        {busy ? (
          <div className="py-4">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
              <p className="font-medium">{progress?.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                This runs entirely in your browser.
              </p>
            </div>
            <Progress value={(progress?.progress ?? 0) * 100} className="h-2" />
            <div className="mt-6 space-y-2">
              {stages.map((s) => {
                const order = ["analyzing", "ocr", "building"];
                const current = order.indexOf(progress?.stage ?? "analyzing");
                const idx = order.indexOf(s.key);
                const state =
                  idx < current ? "done" : idx === current ? "active" : "todo";
                return (
                  <div
                    key={s.key}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
                      state === "active" && "bg-primary/10 text-primary",
                      state === "todo" && "text-muted-foreground",
                    )}
                  >
                    <s.icon className="h-4 w-4" />
                    {s.label}
                    {state === "done" && (
                      <span className="ml-auto text-xs text-emerald-500">✓</span>
                    )}
                    {state === "active" && (
                      <Loader2 className="ml-auto h-3.5 w-3.5 animate-spin" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                "mt-2 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-colors",
                dragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40",
              )}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white">
                <UploadCloud className="h-7 w-7" />
              </span>
              <div>
                <p className="font-medium">
                  <span className="text-primary">Click to upload</span> or drag &amp; drop
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  PNG, JPG, JPEG or PDF · up to 15MB
                </p>
              </div>
              <input
                type="file"
                accept={ACCEPTED_IMPORT_TYPES}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </label>

            {error && (
              <div className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
                <FileWarning className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="flex items-start gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              This tool only converts uploads into editable layouts. It does not
              verify or claim the authenticity of any document. Use fictional
              documents you own or have permission to use.
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
