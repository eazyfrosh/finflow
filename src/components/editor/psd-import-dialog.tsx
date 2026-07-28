"use client";

import * as React from "react";
import {
  UploadCloud,
  Layers,
  Type,
  ImageIcon,
  Loader2,
  FileWarning,
  Info,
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
import { Button } from "@/components/ui/button";
import {
  buildDocFromPsd,
  type PsdImportProgress,
  type PsdImportResult,
} from "@/lib/editor/psd-import";
import type { EditorDoc } from "@/lib/editor/types";
import { cn } from "@/lib/utils";

export function PsdImportDialog({
  open,
  onOpenChange,
  onImported,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImported: (doc: EditorDoc, name: string) => void;
}) {
  const [progress, setProgress] = React.useState<PsdImportProgress | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [report, setReport] = React.useState<PsdImportResult | null>(null);
  const busy = progress !== null && progress.stage !== "done";

  React.useEffect(() => {
    if (open) {
      setError(null);
      setReport(null);
      setProgress(null);
    }
  }, [open]);

  async function handleFile(file: File) {
    setError(null);
    setReport(null);
    const isPsd = /\.psd$|\.psb$/i.test(file.name);
    if (!isPsd) {
      setError("Please choose a .psd or .psb file.");
      return;
    }
    if (file.size > 120 * 1024 * 1024) {
      setError("That file is very large (over 120MB). Try flattening unused layers first.");
      return;
    }
    try {
      setProgress({ stage: "reading", message: "Opening file…", progress: 0.05 });
      const result = await buildDocFromPsd(file, setProgress);
      setProgress(null);

      if (result.doc.elements.length === 0) {
        setError(
          "No editable layers were found in that PSD. If the file is flattened, there is only one merged image to work with.",
        );
        return;
      }

      setReport(result);
      const name = file.name.replace(/\.[^.]+$/, "") || "PSD template";
      toast.success("PSD imported", {
        description: `${result.textLayers} text and ${result.imageLayers} image layers are now editable.`,
      });
      onImported(result.doc, name);
    } catch (e) {
      setProgress(null);
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong while reading that PSD.",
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
            <Layers className="h-5 w-5 text-primary" /> Import PSD Template
          </DialogTitle>
          <DialogDescription>
            Upload a layered Photoshop file you created or have the rights to
            use. Its layers become editable elements you can restyle here.
          </DialogDescription>
        </DialogHeader>

        {busy ? (
          <div className="py-6">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
              <p className="font-medium">{progress?.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Parsed entirely in your browser.
              </p>
            </div>
            <Progress value={(progress?.progress ?? 0) * 100} className="h-2" />
          </div>
        ) : report ? (
          <ImportReport report={report} onClose={() => onOpenChange(false)} />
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
                  .psd or .psb — layers are read directly from the file
                </p>
              </div>
              <input
                type="file"
                accept=".psd,.psb,image/vnd.adobe.photoshop"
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

            <div className="space-y-1.5 rounded-lg bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground">
              <p className="flex items-start gap-2">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Text, image and shape layers come across as separate editable
                  elements. Adjustment layers, layer effects and masks are not
                  reproduced, and fonts not available here are substituted with
                  the closest match.
                </span>
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ImportReport({
  report,
  onClose,
}: {
  report: PsdImportResult;
  onClose: () => void;
}) {
  return (
    <div className="space-y-4 py-2">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={Type}
          label="Text layers"
          value={String(report.textLayers)}
        />
        <Stat
          icon={ImageIcon}
          label="Image layers"
          value={String(report.imageLayers)}
        />
      </div>

      {report.substitutedFonts.length > 0 && (
        <div className="rounded-lg bg-amber-500/10 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-400">
          <p className="font-medium">Fonts not installed on this device</p>
          <p className="mt-1">
            {report.substitutedFonts.join(", ")} — the text keeps the font the
            PSD specifies, so it will render correctly on any device that has
            it. Here it falls back to the closest match. Install the font, or
            pick another in the Design panel.
          </p>
        </div>
      )}

      {report.skipped.length > 0 && (
        <div className="rounded-lg bg-muted/60 px-3 py-2.5 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">
            {report.skipped.length} layer
            {report.skipped.length === 1 ? "" : "s"} skipped
          </p>
          <p className="mt-1">
            {report.skipped.slice(0, 6).join(", ")}
            {report.skipped.length > 6 ? "…" : ""} — adjustment layers, effects
            and empty layers can&apos;t be represented.
          </p>
        </div>
      )}

      <Button variant="gradient" className="w-full" onClick={onClose}>
        Start editing
      </Button>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Type;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border p-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-2 font-display text-xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
