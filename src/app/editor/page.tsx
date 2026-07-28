"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Sparkles, Layers, SlidersHorizontal, Cloud, CloudOff, X } from "lucide-react";
import { toast } from "sonner";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useTemplates } from "@/components/providers/templates-provider";
import { EditorProvider, useEditor } from "@/components/editor/editor-store";
import { EditorViewProvider } from "@/components/editor/editor-view";
import { CanvasEditor } from "@/components/editor/canvas-editor";
import { EditorToolbar } from "@/components/editor/editor-toolbar";
import { PropertiesPanel } from "@/components/editor/properties-panel";
import { LayersPanel } from "@/components/editor/layers-panel";
import { ImportDialog } from "@/components/editor/import-dialog";
import { PsdImportDialog } from "@/components/editor/psd-import-dialog";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { createBlankDoc } from "@/lib/editor/import-template";
import { exportAsPng, exportAsPdf } from "@/lib/export";
import { slugify, cn, formatRelativeTime } from "@/lib/utils";
import type { EditorDoc } from "@/lib/editor/types";

function EditorPageInner() {
  const params = useSearchParams();
  const { getTemplate, loading } = useTemplates();
  const id = params.get("id");
  const importFlag = params.get("import") === "1";
  const psdFlag = params.get("psd") === "1";

  const [initial, setInitial] = React.useState<{
    doc: EditorDoc;
    name: string;
    id: string | null;
    source: "import" | "blank";
  } | null>(null);

  React.useEffect(() => {
    if (loading || initial) return;
    if (id) {
      const t = getTemplate(id);
      if (t) {
        setInitial({ doc: t.doc, name: t.name, id: t.id, source: t.source });
        return;
      }
    }
    setInitial({
      doc: createBlankDoc(),
      name: psdFlag
        ? "PSD template"
        : importFlag
          ? "Imported template"
          : "Untitled template",
      id: null,
      source: importFlag || psdFlag ? "import" : "blank",
    });
  }, [loading, initial, id, importFlag, psdFlag, getTemplate]);

  if (!initial) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <LogoMark className="h-12 w-12 animate-pulse" />
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading editor…
        </p>
      </div>
    );
  }

  return (
    <EditorViewProvider>
      <EditorProvider initialDoc={initial.doc}>
        <Workspace
          initialName={initial.name}
          initialId={initial.id}
          source={initial.source}
          autoImport={importFlag && !initial.id}
          autoPsd={psdFlag && !initial.id}
        />
      </EditorProvider>
    </EditorViewProvider>
  );
}

function Workspace({
  initialName,
  initialId,
  source,
  autoImport,
  autoPsd,
}: {
  initialName: string;
  initialId: string | null;
  source: "import" | "blank";
  autoImport: boolean;
  autoPsd: boolean;
}) {
  const router = useRouter();
  const {
    doc,
    replaceDoc,
    undo,
    redo,
    duplicateSelected,
    removeSelected,
    selectedIds,
    updateElements,
    select,
  } = useEditor();
  const { saveTemplate } = useTemplates();

  const [name, setName] = React.useState(initialName);
  const currentId = React.useRef<string | null>(initialId);
  const sourceRef = React.useRef(source);
  const [importOpen, setImportOpen] = React.useState(autoImport);
  const [psdOpen, setPsdOpen] = React.useState(autoPsd);
  const [exporting, setExporting] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<number | null>(null);
  const [mobilePanel, setMobilePanel] = React.useState<null | "props" | "layers">(null);
  const surfaceRef = React.useRef<HTMLDivElement>(null);
  const dirtyRef = React.useRef(false);
  const firstRender = React.useRef(true);

  const doSave = React.useCallback(
    (silent = false) => {
      const saved = saveTemplate(
        name.trim() || "Untitled template",
        doc,
        sourceRef.current,
        currentId.current ?? undefined,
      );
      currentId.current = saved.id;
      setSavedAt(Date.now());
      if (!silent) toast.success("Template saved");
    },
    [saveTemplate, name, doc],
  );

  // Auto-save (debounced) after the first change.
  React.useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    dirtyRef.current = true;
    const t = setTimeout(() => doSave(true), 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, name]);

  async function handleExport(format: "png" | "pdf") {
    if (!surfaceRef.current) return;
    select(null);
    setExporting(true);
    // Let the deselect render before capturing (removes handles/outlines).
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    try {
      const filename = slugify(name || "finflow-template");
      if (format === "png") await exportAsPng(surfaceRef.current, filename);
      else await exportAsPdf(surfaceRef.current, filename);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch (e) {
      toast.error("Export failed", {
        description: e instanceof Error ? e.message : undefined,
      });
    } finally {
      setExporting(false);
    }
  }

  function handleSave() {
    setSaving(true);
    doSave(false);
    setTimeout(() => setSaving(false), 400);
  }

  // Keyboard shortcuts
  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const typing =
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSave();
        return;
      }
      if (typing) return;

      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelected();
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedIds.length) {
        e.preventDefault();
        removeSelected();
      } else if (e.key === "Escape") {
        select(null);
      } else if (e.key.startsWith("Arrow") && selectedIds.length) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        updateElements(selectedIds, (el) => ({ x: el.x + dx, y: el.y + dy }));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIds, undo, redo, duplicateSelected, removeSelected, select, updateElements]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="flex h-14 items-center gap-3 border-b border-border px-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/templates">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <LogoMark className="h-8 w-8" />
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-9 w-48 border-transparent bg-transparent font-medium hover:border-border focus-visible:border-primary/50 sm:w-64"
        />
        <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          {savedAt ? (
            <>
              <Cloud className="h-3.5 w-3.5 text-emerald-500" /> Saved{" "}
              {formatRelativeTime(savedAt)}
            </>
          ) : (
            <>
              <CloudOff className="h-3.5 w-3.5" /> Not saved yet
            </>
          )}
        </span>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPsdOpen(true)}
          >
            <Layers className="h-4 w-4" /> Import PSD
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setImportOpen(true)}
          >
            <Sparkles className="h-4 w-4" /> AI Import
          </Button>
          <div className="flex items-center gap-1 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobilePanel(mobilePanel === "layers" ? null : "layers")}
            >
              <Layers className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobilePanel(mobilePanel === "props" ? null : "props")}
            >
              <SlidersHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <EditorToolbar
        onSave={handleSave}
        onExport={handleExport}
        exporting={exporting}
        saving={saving}
      />

      <div className="flex min-h-0 flex-1">
        {/* Canvas */}
        <div className="min-w-0 flex-1">
          <CanvasEditor surfaceRef={surfaceRef} />
        </div>

        {/* Right panel (desktop) */}
        <aside className="hidden w-80 shrink-0 border-l border-border lg:block">
          <Tabs defaultValue="props" className="flex h-full flex-col">
            <TabsList className="m-2 grid grid-cols-2">
              <TabsTrigger value="props">
                <SlidersHorizontal className="h-4 w-4" /> Design
              </TabsTrigger>
              <TabsTrigger value="layers">
                <Layers className="h-4 w-4" /> Layers
              </TabsTrigger>
            </TabsList>
            <TabsContent value="props" className="mt-0 flex-1 overflow-y-auto">
              <PropertiesPanel />
            </TabsContent>
            <TabsContent value="layers" className="mt-0 flex-1 overflow-hidden">
              <div className="h-[calc(100vh-8rem)]">
                <LayersPanel />
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Mobile panel drawer */}
        {mobilePanel && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobilePanel(null)}
            />
            <div className="absolute inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-border bg-card">
              <div className="flex items-center justify-between border-b border-border px-4 py-2">
                <span className="text-sm font-semibold">
                  {mobilePanel === "props" ? "Design" : "Layers"}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setMobilePanel(null)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className={cn(mobilePanel === "layers" && "h-80")}>
                {mobilePanel === "props" ? <PropertiesPanel /> : <LayersPanel />}
              </div>
            </div>
          </div>
        )}
      </div>

      <ImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={(newDoc, suggested) => {
          replaceDoc(newDoc);
          setName(suggested);
          sourceRef.current = "import";
          currentId.current = null;
          router.replace("/editor?import=1");
        }}
      />

      <PsdImportDialog
        open={psdOpen}
        onOpenChange={setPsdOpen}
        onImported={(newDoc, suggested) => {
          replaceDoc(newDoc);
          setName(suggested);
          sourceRef.current = "import";
          currentId.current = null;
        }}
      />
    </div>
  );
}

export default function EditorPage() {
  const { user, loading } = useRequireAuth();
  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  return (
    <React.Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      }
    >
      <EditorPageInner />
    </React.Suspense>
  );
}
