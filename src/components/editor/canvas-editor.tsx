"use client";

import * as React from "react";
import { useEditor } from "./editor-store";
import { useEditorView } from "./editor-view";
import { ElementView } from "./element-view";
import type { EditorElement, TextElement } from "@/lib/editor/types";
import { fitTextPatch, fitHeightPatch } from "@/lib/editor/measure";
import { cn } from "@/lib/utils";

type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

interface MoveInteraction {
  kind: "move";
  startX: number;
  startY: number;
  origin: Record<string, { x: number; y: number }>;
}
interface ResizeInteraction {
  kind: "resize";
  handle: Handle;
  startX: number;
  startY: number;
  box: { x: number; y: number; w: number; h: number };
  id: string;
}
type Interaction = MoveInteraction | ResizeInteraction;

const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

export function CanvasEditor({
  surfaceRef,
}: {
  surfaceRef: React.RefObject<HTMLDivElement | null>;
}) {
  const {
    doc,
    selectedIds,
    select,
    setSelection,
    updateElements,
    beginTransient,
    endTransient,
  } = useEditor();
  const { zoom, gridEnabled, snapEnabled, gridSize } = useEditorView();

  const interactionRef = React.useRef<Interaction | null>(null);
  const snapshotRef = React.useRef<ReturnType<typeof beginTransient> | null>(null);
  const rectRef = React.useRef<DOMRect | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [marquee, setMarquee] = React.useState<
    null | { x: number; y: number; w: number; h: number }
  >(null);
  const marqueeStart = React.useRef<{ x: number; y: number } | null>(null);
  const [guides, setGuides] = React.useState<{ v: number[]; h: number[] }>({
    v: [],
    h: [],
  });
  const editRef = React.useRef<HTMLDivElement | null>(null);
  // Snapshot of the element's text state before an inline edit, so Escape can
  // cancel cleanly and leave no trace.
  const preEditRef = React.useRef<Partial<TextElement> | null>(null);

  // Focus the inline editor and place the caret at the end when editing starts.
  React.useEffect(() => {
    if (!editingId || !editRef.current) return;
    const node = editRef.current;
    node.focus();
    const range = document.createRange();
    range.selectNodeContents(node);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }, [editingId]);

  const toSurface = (clientX: number, clientY: number) => {
    const rect = rectRef.current!;
    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  // ---- Move / Resize handling ----
  React.useEffect(() => {
    function onMove(e: PointerEvent) {
      const it = interactionRef.current;
      if (it) {
        e.preventDefault();
        const dx = (e.clientX - it.startX) / zoom;
        const dy = (e.clientY - it.startY) / zoom;

        if (it.kind === "move") {
          const others = doc.elements.filter((el) => !selectedIds.includes(el.id));
          // Group bounding box of moving elements.
          const moving = selectedIds
            .map((id) => it.origin[id])
            .filter(Boolean) as { x: number; y: number }[];
          const movingEls = doc.elements.filter((el) => selectedIds.includes(el.id));
          let ndx = dx;
          let ndy = dy;
          const vLines: number[] = [];
          const hLines: number[] = [];

          if (snapEnabled && movingEls.length) {
            const bx = Math.min(...movingEls.map((el, i) => (moving[i]?.x ?? el.x)));
            const by = Math.min(...movingEls.map((el, i) => (moving[i]?.y ?? el.y)));
            const bw = Math.max(
              ...movingEls.map((el, i) => (moving[i]?.x ?? el.x) + el.w),
            ) - bx;
            const bh = Math.max(
              ...movingEls.map((el, i) => (moving[i]?.y ?? el.y) + el.h),
            ) - by;

            const candX = [0, doc.width / 2, doc.width];
            const candY = [0, doc.height / 2, doc.height];
            for (const o of others) {
              candX.push(o.x, o.x + o.w / 2, o.x + o.w);
              candY.push(o.y, o.y + o.h / 2, o.y + o.h);
            }
            const targetsX = [bx + dx, bx + dx + bw / 2, bx + dx + bw];
            const targetsY = [by + dy, by + dy + bh / 2, by + dy + bh];
            const th = 6;
            for (const t of targetsX) {
              for (const c of candX) {
                if (Math.abs(t - c) < th) {
                  ndx += c - t;
                  vLines.push(c);
                  break;
                }
              }
            }
            for (const t of targetsY) {
              for (const c of candY) {
                if (Math.abs(t - c) < th) {
                  ndy += c - t;
                  hLines.push(c);
                  break;
                }
              }
            }
          }

          setGuides({ v: vLines, h: hLines });
          updateElements(
            selectedIds,
            (el) => {
              const o = it.origin[el.id];
              if (!o) return {};
              let nx = o.x + ndx;
              let ny = o.y + ndy;
              if (gridEnabled) {
                nx = Math.round(nx / gridSize) * gridSize;
                ny = Math.round(ny / gridSize) * gridSize;
              }
              return { x: nx, y: ny };
            },
            false,
          );
        } else if (it.kind === "resize") {
          const b = it.box;
          let { x, y, w, h } = b;
          if (it.handle.includes("e")) w = b.w + dx;
          if (it.handle.includes("s")) h = b.h + dy;
          if (it.handle.includes("w")) {
            w = b.w - dx;
            x = b.x + dx;
          }
          if (it.handle.includes("n")) {
            h = b.h - dy;
            y = b.y + dy;
          }
          w = Math.max(12, w);
          h = Math.max(12, h);
          if (gridEnabled) {
            w = Math.round(w / gridSize) * gridSize;
            h = Math.round(h / gridSize) * gridSize;
          }
          const patch: Partial<EditorElement> = { x, y, w, h };
          const target = doc.elements.find((el) => el.id === it.id);
          if (target?.type === "text") {
            // Scale font with vertical resize on corner handles.
            if (it.handle.length === 2) {
              const ratio = h / b.h;
              (patch as { fontSize?: number }).fontSize = Math.max(
                8,
                Math.round(target.fontSize * ratio),
              );
            }
          }
          updateElements([it.id], patch, false);
        }
      } else if (marqueeStart.current) {
        const p = toSurface(e.clientX, e.clientY);
        const s = marqueeStart.current;
        setMarquee({
          x: Math.min(s.x, p.x),
          y: Math.min(s.y, p.y),
          w: Math.abs(p.x - s.x),
          h: Math.abs(p.y - s.y),
        });
      }
    }

    function onUp() {
      if (interactionRef.current && snapshotRef.current) {
        endTransient(snapshotRef.current);
      }
      if (marqueeStart.current && marquee) {
        const sel = doc.elements
          .filter(
            (el) =>
              el.x < marquee.x + marquee.w &&
              el.x + el.w > marquee.x &&
              el.y < marquee.y + marquee.h &&
              el.y + el.h > marquee.y,
          )
          .map((el) => el.id);
        setSelection(sel);
      }
      interactionRef.current = null;
      snapshotRef.current = null;
      marqueeStart.current = null;
      setMarquee(null);
      setGuides({ v: [], h: [] });
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [
    doc,
    selectedIds,
    zoom,
    gridEnabled,
    gridSize,
    snapEnabled,
    marquee,
    updateElements,
    endTransient,
    setSelection,
  ]);

  function startMove(e: React.PointerEvent, el: EditorElement) {
    // Let clicks inside the element being edited place the caret instead of
    // starting a drag; clicking a different element commits the edit first.
    if (editingId === el.id) return;
    if (editingId) commitText();
    e.stopPropagation();
    const additive = e.shiftKey;
    let ids = selectedIds;
    if (!selectedIds.includes(el.id)) {
      if (additive) {
        ids = [...selectedIds, el.id];
        setSelection(ids);
      } else {
        ids = [el.id];
        select(el.id);
      }
    } else if (additive) {
      ids = selectedIds.filter((i) => i !== el.id);
      setSelection(ids);
      return;
    }
    if (el.locked) return;
    rectRef.current = surfaceRef.current!.getBoundingClientRect();
    snapshotRef.current = beginTransient();
    const origin: Record<string, { x: number; y: number }> = {};
    for (const id of ids) {
      const found = doc.elements.find((x) => x.id === id);
      if (found) origin[id] = { x: found.x, y: found.y };
    }
    interactionRef.current = {
      kind: "move",
      startX: e.clientX,
      startY: e.clientY,
      origin,
    };
  }

  function startResize(e: React.PointerEvent, handle: Handle, el: EditorElement) {
    e.stopPropagation();
    rectRef.current = surfaceRef.current!.getBoundingClientRect();
    snapshotRef.current = beginTransient();
    interactionRef.current = {
      kind: "resize",
      handle,
      startX: e.clientX,
      startY: e.clientY,
      box: { x: el.x, y: el.y, w: el.w, h: el.h },
      id: el.id,
    };
  }

  function onSurfacePointerDown(e: React.PointerEvent) {
    if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.surface) {
      setEditingId(null);
      select(null);
      rectRef.current = surfaceRef.current!.getBoundingClientRect();
      const p = toSurface(e.clientX, e.clientY);
      marqueeStart.current = p;
    }
  }

  function beginEdit(el: EditorElement) {
    if (el.type !== "text" || el.locked) return;
    select(el.id);
    const t = el as TextElement;
    preEditRef.current = {
      content: t.content,
      backgroundColor: t.backgroundColor,
      x: t.x,
      w: t.w,
      h: t.h,
    };
    // For an imported field, prefill the recognized value and mask the
    // original so the user edits on a clean surface. Done transiently so a
    // cancelled edit leaves no trace.
    if (t.isField && t.content === "") {
      updateElements(
        [el.id],
        {
          content: t.recognizedText ?? "",
          backgroundColor: t.backgroundColor ?? t.maskColor ?? null,
        } as Partial<EditorElement>,
        false,
      );
    }
    setEditingId(el.id);
  }

  /**
   * Grow the box as the user types so the text never spills outside its
   * bounds and overlaps neighbouring elements. Applied transiently (no
   * history entry) — the commit path records the final size.
   */
  function liveGrow(el: EditorElement, value: string) {
    if (el.type !== "text") return;
    const t = el as TextElement;
    // Shrink-to-fit already keeps the text inside the box.
    if (t.autoFit) return;
    const patch = t.wrap === false ? fitTextPatch(t, value) : fitHeightPatch(t, value);
    if (patch.h === t.h && (!("w" in patch) || patch.w === t.w)) return;
    updateElements([el.id], patch as Partial<EditorElement>, false);
  }

  function cancelEdit() {
    if (editingId && preEditRef.current) {
      updateElements(
        [editingId],
        preEditRef.current as Partial<EditorElement>,
        false,
      );
    }
    preEditRef.current = null;
    setEditingId(null);
  }

  function commitText() {
    if (editingId && editRef.current) {
      const el = doc.elements.find((e) => e.id === editingId);
      const value = editRef.current.innerText;
      if (el && el.type === "text" && (el as TextElement).isField) {
        const t = el as TextElement;
        const original = (t.recognizedText ?? "").trim();
        if (!value.trim() || value.trim() === original) {
          // Unchanged (or emptied): restore the exact original pixels.
          updateElements(
            [editingId],
            { content: "", backgroundColor: null } as Partial<EditorElement>,
            false,
          );
        } else {
          // Replaced: keep the new text on a matching paper-colored mask, and
          // grow the field so a longer value isn't clipped by the tight box.
          updateElements(
            [editingId],
            {
              content: value,
              backgroundColor: t.maskColor ?? t.backgroundColor ?? null,
              ...fitTextPatch(t, value),
            } as Partial<EditorElement>,
            true,
          );
        }
      } else if (el && el.type === "text") {
        // Plain text: grow so nothing clips. Wrapping boxes keep the author's
        // width and grow downward; no-wrap boxes grow along the line.
        const t = el as TextElement;
        const grow =
          t.autoFit || !value.trim()
            ? {}
            : t.wrap === false
              ? fitTextPatch(t, value)
              : fitHeightPatch(t, value);
        updateElements(
          [editingId],
          { content: value, ...grow } as Partial<EditorElement>,
          true,
        );
      }
    }
    preEditRef.current = null;
    setEditingId(null);
  }

  // Inline-editing keys: Escape cancels, Enter commits, Shift+Enter newline.
  // Registered in the capture phase so it runs before the page-level handler.
  const editingRef = React.useRef(editingId);
  editingRef.current = editingId;
  React.useEffect(() => {
    if (!editingId) return;
    function onKey(e: KeyboardEvent) {
      if (!editingRef.current) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        cancelEdit();
      } else if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        commitText();
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId, doc]);

  // Enter or F2 starts editing the selected text element (Canva/Figma style).
  React.useEffect(() => {
    if (editingId) return;
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (
        target.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }
      if (e.key !== "Enter" && e.key !== "F2") return;
      if (selectedIds.length !== 1) return;
      const el = doc.elements.find((x) => x.id === selectedIds[0]);
      if (el?.type === "text" && !el.locked) {
        e.preventDefault();
        beginEdit(el);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId, selectedIds, doc]);

  const bg = doc.background;
  const background = bg.gradient
    ? `linear-gradient(${bg.gradient.angle}deg, ${bg.gradient.from}, ${bg.gradient.to})`
    : bg.color;

  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-muted/40 p-8">
      <div
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "top center",
        }}
      >
        <div
          ref={surfaceRef}
          data-surface="true"
          onPointerDown={onSurfacePointerDown}
          className="relative shadow-2xl"
          style={{ width: doc.width, height: doc.height, background }}
        >
          {/* Reference image */}
          {bg.referenceImage && bg.referenceOpacity > 0 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bg.referenceImage}
              alt=""
              data-surface="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "fill",
                opacity: bg.referenceOpacity,
                pointerEvents: "none",
              }}
            />
          )}

          {/* Grid */}
          {gridEnabled && (
            <div
              data-surface="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(99,102,241,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)",
                backgroundSize: `${gridSize * 4}px ${gridSize * 4}px`,
              }}
            />
          )}

          {/* Elements */}
          {doc.elements.map((el) => {
            if (!el.visible) return null;
            const isSelected = selectedIds.includes(el.id);
            const isEditing = editingId === el.id;
            const editable = el.type === "text";
            return (
              <div
                key={el.id}
                onPointerDown={(e) => startMove(e, el)}
                onDoubleClick={(e) => {
                  if (editable) {
                    e.stopPropagation();
                    beginEdit(el);
                  }
                }}
                className={cn(
                  "absolute",
                  el.locked ? "cursor-not-allowed" : "cursor-move",
                  // Subtle hover hint so empty imported fields are discoverable
                  // without altering the accurate default look.
                  el.type === "text" &&
                    el.content === "" &&
                    (el as TextElement).isField &&
                    !isEditing &&
                    "hover:ring-1 hover:ring-primary/50",
                )}
                style={{
                  left: el.x,
                  top: el.y,
                  width: el.w,
                  height: el.h,
                  transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                  opacity: el.opacity,
                  // Lift the element being edited above both the other
                  // elements and the click-catcher, so the text you are
                  // typing is never painted over and clicks inside it place
                  // the caret instead of ending the edit.
                  zIndex: isEditing ? 30 : undefined,
                  outline: isEditing
                    ? "2px solid hsl(var(--primary))"
                    : isSelected
                      ? "2px solid hsl(var(--primary))"
                      : "1px solid transparent",
                  outlineOffset: 0,
                }}
              >
                <ElementView
                  element={el}
                  editing={isEditing}
                  editRef={editRef}
                  onTextInput={(value) => liveGrow(el, value)}
                />

                {/* Resize handles (single selection, unlocked, not editing) */}
                {isSelected &&
                  selectedIds.length === 1 &&
                  !el.locked &&
                  !isEditing && (
                    <>
                      {HANDLES.map((handle) => (
                        <div
                          key={handle}
                          onPointerDown={(e) => startResize(e, handle, el)}
                          className="absolute z-10 h-2.5 w-2.5 rounded-full border border-white bg-primary shadow"
                          style={handleStyle(handle)}
                        />
                      ))}
                    </>
                  )}
              </div>
            );
          })}

          {/* Click-away catcher: commits the edit when clicking off the text.
              Sits below the edited element (z-30) so it never intercepts
              clicks meant to position the caret. */}
          {editingId && (
            <div
              className="absolute inset-0"
              style={{ zIndex: 5 }}
              data-surface="true"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).dataset.surface) commitText();
              }}
            />
          )}

          {/* Alignment guides */}
          {guides.v.map((x, i) => (
            <div
              key={`v${i}`}
              className="pointer-events-none absolute top-0 bottom-0 w-px bg-pink-500"
              style={{ left: x }}
            />
          ))}
          {guides.h.map((y, i) => (
            <div
              key={`h${i}`}
              className="pointer-events-none absolute left-0 right-0 h-px bg-pink-500"
              style={{ top: y }}
            />
          ))}

          {/* Marquee */}
          {marquee && (
            <div
              className="pointer-events-none absolute border border-primary bg-primary/10"
              style={{
                left: marquee.x,
                top: marquee.y,
                width: marquee.w,
                height: marquee.h,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function handleStyle(handle: Handle): React.CSSProperties {
  const map: Record<Handle, React.CSSProperties> = {
    nw: { left: -5, top: -5, cursor: "nwse-resize" },
    n: { left: "50%", top: -5, marginLeft: -5, cursor: "ns-resize" },
    ne: { right: -5, top: -5, cursor: "nesw-resize" },
    e: { right: -5, top: "50%", marginTop: -5, cursor: "ew-resize" },
    se: { right: -5, bottom: -5, cursor: "nwse-resize" },
    s: { left: "50%", bottom: -5, marginLeft: -5, cursor: "ns-resize" },
    sw: { left: -5, bottom: -5, cursor: "nesw-resize" },
    w: { left: -5, top: "50%", marginTop: -5, cursor: "ew-resize" },
  };
  return { position: "absolute", ...map[handle] };
}
