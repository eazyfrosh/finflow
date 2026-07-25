"use client";

import * as React from "react";
import {
  Plus,
  Type,
  Square,
  Minus,
  QrCode,
  Table as TableIcon,
  ImagePlus,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Grid3x3,
  Magnet,
  Download,
  Save,
  FileImage,
  FileText,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useEditor } from "./editor-store";
import { useEditorView } from "./editor-view";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { createElement } from "@/lib/editor/factory";
import type { ElementType } from "@/lib/editor/types";
import { cn } from "@/lib/utils";

const addItems: { type: ElementType; label: string; icon: typeof Type }[] = [
  { type: "text", label: "Text", icon: Type },
  { type: "image", label: "Image", icon: ImagePlus },
  { type: "shape", label: "Shape", icon: Square },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "qr", label: "QR code", icon: QrCode },
  { type: "table", label: "Table", icon: TableIcon },
];

export function EditorToolbar({
  onSave,
  onExport,
  exporting,
  saving,
}: {
  onSave: () => void;
  onExport: (format: "png" | "pdf") => void;
  exporting: boolean;
  saving: boolean;
}) {
  const { addElement, doc, undo, redo, canUndo, canRedo } = useEditor();
  const {
    zoom,
    zoomIn,
    zoomOut,
    setZoom,
    gridEnabled,
    setGridEnabled,
    snapEnabled,
    setSnapEnabled,
  } = useEditorView();

  function add(type: ElementType) {
    if (type === "image") {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
          toast.error("Image too large (max 2MB)");
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const el = createElement("image", doc);
          if (el.type === "image") el.src = reader.result as string;
          addElement(el);
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }
    addElement(createElement(type, doc));
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-background/80 px-3 py-2 backdrop-blur">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="gradient" size="sm">
            <Plus className="h-4 w-4" /> Add
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {addItems.map((item) => (
            <DropdownMenuItem key={item.type} onClick={() => add(item.type)}>
              <item.icon className="h-4 w-4" /> {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Divider />

      <Tooltip content="Undo (⌘Z)">
        <Button variant="ghost" size="icon" onClick={undo} disabled={!canUndo}>
          <Undo2 className="h-4 w-4" />
        </Button>
      </Tooltip>
      <Tooltip content="Redo (⌘⇧Z)">
        <Button variant="ghost" size="icon" onClick={redo} disabled={!canRedo}>
          <Redo2 className="h-4 w-4" />
        </Button>
      </Tooltip>

      <Divider />

      <Tooltip content="Zoom out">
        <Button variant="ghost" size="icon" onClick={zoomOut}>
          <ZoomOut className="h-4 w-4" />
        </Button>
      </Tooltip>
      <button
        onClick={() => setZoom(1)}
        className="min-w-[3.5rem] rounded-md px-2 py-1 text-center text-xs font-medium tabular-nums hover:bg-accent/10"
      >
        {Math.round(zoom * 100)}%
      </button>
      <Tooltip content="Zoom in">
        <Button variant="ghost" size="icon" onClick={zoomIn}>
          <ZoomIn className="h-4 w-4" />
        </Button>
      </Tooltip>

      <Divider />

      <Tooltip content="Toggle grid">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setGridEnabled(!gridEnabled)}
          className={cn(gridEnabled && "bg-primary/10 text-primary")}
        >
          <Grid3x3 className="h-4 w-4" />
        </Button>
      </Tooltip>
      <Tooltip content="Snap to grid & guides">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSnapEnabled(!snapEnabled)}
          className={cn(snapEnabled && "bg-primary/10 text-primary")}
        >
          <Magnet className="h-4 w-4" />
        </Button>
      </Tooltip>

      <div className="ml-auto flex items-center gap-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" disabled={exporting}>
              {exporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onExport("png")}>
              <FileImage className="h-4 w-4" /> Export as PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport("pdf")}>
              <FileText className="h-4 w-4" /> Export as PDF
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="gradient" size="sm" onClick={onSave} disabled={saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save
        </Button>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="mx-1 h-6 w-px bg-border" />;
}
