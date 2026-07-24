"use client";

import * as React from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Download,
  Save,
  FileImage,
  FileText,
  Loader2,
  RotateCcw,
  Eye,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentEditor } from "@/components/document/document-editor";
import { DocumentPreview } from "@/components/document/document-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useProjects } from "@/components/providers/projects-provider";
import { createDefaultDocument } from "@/lib/document-defaults";
import { PRESET_SAMPLES } from "@/lib/document-defaults";
import { exportAsPng, exportAsPdf } from "@/lib/export";
import { slugify, cn } from "@/lib/utils";
import type { DocumentData, DocumentType } from "@/lib/types";

function GeneratorInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { getProject, saveProject } = useProjects();

  const projectId = params.get("id");
  const initialType = params.get("type") as DocumentType | null;

  const [data, setData] = React.useState<DocumentData>(() => {
    if (projectId) {
      const existing = getProject(projectId);
      if (existing) return existing.data;
    }
    const base = createDefaultDocument(initialType ?? "payment-confirmation");
    if (initialType && PRESET_SAMPLES[initialType]) {
      return { ...base, ...PRESET_SAMPLES[initialType], documentType: initialType };
    }
    return base;
  });

  const [currentId, setCurrentId] = React.useState<string | null>(projectId);
  const [name, setName] = React.useState(() =>
    projectId ? (getProject(projectId)?.name ?? "Untitled document") : "Untitled document",
  );
  const [saveOpen, setSaveOpen] = React.useState(false);
  const [exporting, setExporting] = React.useState<"png" | "pdf" | null>(null);
  const [mobileView, setMobileView] = React.useState<"edit" | "preview">("edit");
  const previewRef = React.useRef<HTMLDivElement>(null);

  async function handleExport(format: "png" | "pdf") {
    if (!previewRef.current) return;
    setExporting(format);
    try {
      const filename = slugify(name || "finflow-document");
      if (format === "png") await exportAsPng(previewRef.current, filename);
      else await exportAsPdf(previewRef.current, filename);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (err) {
      toast.error("Export failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setExporting(null);
    }
  }

  function handleSave() {
    const saved = saveProject(name.trim() || "Untitled document", data, currentId ?? undefined);
    setCurrentId(saved.id);
    setSaveOpen(false);
    toast.success("Project saved", { description: `“${saved.name}” is in your projects.` });
    router.replace(`/dashboard/generator?id=${saved.id}`);
  }

  function reset() {
    setData(createDefaultDocument(data.documentType));
    toast.info("Reset to defaults");
  }

  return (
    <div>
      <PageHeader
        title="Document Generator"
        description="Design a fictional document with a live preview."
      >
        <Button variant="outline" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Reset
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={!!exporting}>
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => handleExport("png")}>
              <FileImage className="h-4 w-4" /> Export as PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("pdf")}>
              <FileText className="h-4 w-4" /> Export as PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="gradient" onClick={() => setSaveOpen(true)}>
          <Save className="h-4 w-4" /> Save
        </Button>
      </PageHeader>

      {/* Mobile toggle */}
      <div className="mb-4 flex rounded-xl border border-border p-1 lg:hidden">
        <button
          onClick={() => setMobileView("edit")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium",
            mobileView === "edit" ? "bg-primary/10 text-primary" : "text-muted-foreground",
          )}
        >
          <Pencil className="h-4 w-4" /> Edit
        </button>
        <button
          onClick={() => setMobileView("preview")}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium",
            mobileView === "preview" ? "bg-primary/10 text-primary" : "text-muted-foreground",
          )}
        >
          <Eye className="h-4 w-4" /> Preview
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_460px]">
        <div
          className={cn(
            "rounded-2xl border border-border bg-card p-5 sm:p-6",
            mobileView === "preview" && "hidden lg:block",
          )}
        >
          <DocumentEditor data={data} onChange={setData} />
        </div>

        <div
          className={cn(
            "lg:sticky lg:top-24 lg:h-fit",
            mobileView === "edit" && "hidden lg:block",
          )}
        >
          <div className="rounded-2xl border border-border bg-gradient-to-br from-muted/40 to-muted/10 p-6">
            <p className="mb-4 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Live Preview
            </p>
            <DocumentPreview ref={previewRef} data={data} />
            <div className="mt-6 flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => handleExport("png")}
                disabled={!!exporting}
              >
                <FileImage className="h-4 w-4" /> PNG
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => handleExport("pdf")}
                disabled={!!exporting}
              >
                <FileText className="h-4 w-4" /> PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save project</DialogTitle>
            <DialogDescription>
              Give your document a name to find it later.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <Label htmlFor="proj-name" className="mb-1.5 block">
              Project name
            </Label>
            <Input
              id="proj-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" onClick={handleSave}>
              <Save className="h-4 w-4" /> Save project
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function GeneratorPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <GeneratorInner />
    </React.Suspense>
  );
}
