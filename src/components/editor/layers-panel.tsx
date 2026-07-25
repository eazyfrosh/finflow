"use client";

import {
  Type,
  Image as ImageIcon,
  Square,
  Minus,
  QrCode,
  Table as TableIcon,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useEditor } from "./editor-store";
import type { ElementType } from "@/lib/editor/types";
import { cn } from "@/lib/utils";

const typeIcon: Record<ElementType, typeof Type> = {
  text: Type,
  image: ImageIcon,
  shape: Square,
  divider: Minus,
  qr: QrCode,
  table: TableIcon,
};

export function LayersPanel() {
  const { doc, selectedIds, select, updateElements, moveLayer } = useEditor();
  // Top layer = last in array; show reversed.
  const ordered = [...doc.elements].reverse();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Layers ({doc.elements.length})
        </p>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {ordered.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">
            No elements yet. Add one from the toolbar or import a template.
          </p>
        )}
        {ordered.map((el, i) => {
          const realIndex = doc.elements.length - 1 - i;
          const Icon = typeIcon[el.type];
          const active = selectedIds.includes(el.id);
          return (
            <div
              key={el.id}
              onClick={() => select(el.id)}
              className={cn(
                "group flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors",
                active
                  ? "bg-primary/10 text-primary"
                  : "hover:bg-accent/10",
                !el.visible && "opacity-50",
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 truncate">{el.name}</span>
              <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    moveLayer(realIndex, realIndex + 1);
                  }}
                  className="rounded p-0.5 hover:bg-background"
                  title="Move up"
                >
                  <ChevronUp className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    moveLayer(realIndex, realIndex - 1);
                  }}
                  className="rounded p-0.5 hover:bg-background"
                  title="Move down"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateElements([el.id], { locked: !el.locked });
                  }}
                  className="rounded p-0.5 hover:bg-background"
                  title={el.locked ? "Unlock" : "Lock"}
                >
                  {el.locked ? (
                    <Lock className="h-3.5 w-3.5" />
                  ) : (
                    <Unlock className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  updateElements([el.id], { visible: !el.visible });
                }}
                className="rounded p-0.5 hover:bg-background"
                title={el.visible ? "Hide" : "Show"}
              >
                {el.visible ? (
                  <Eye className="h-3.5 w-3.5" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
