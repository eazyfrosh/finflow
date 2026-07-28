"use client";

import * as React from "react";
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Underline,
  Strikethrough,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignCenterHorizontal,
  AlignEndHorizontal,
  Bold,
  Italic,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  BringToFront,
  SendToBack,
  Upload,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useEditor } from "./editor-store";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FONT_OPTIONS } from "@/lib/constants";
import type {
  EditorElement,
  TextElement,
  ImageElement,
  ShapeElement,
  DividerElement,
  QrElement,
  TableElement,
} from "@/lib/editor/types";
import { fitTextPatch } from "@/lib/editor/measure";
import { cn } from "@/lib/utils";

export function PropertiesPanel() {
  const { selected, doc } = useEditor();

  if (selected.length === 0) {
    return <DocumentProps />;
  }
  if (selected.length > 1) {
    return <MultiProps count={selected.length} />;
  }
  const el = selected[0];
  return (
    <div className="space-y-5 p-4">
      <CommonHeader el={el} />
      <TransformControls el={el} docW={doc.width} docH={doc.height} />
      {el.type === "text" && <TextProps el={el} />}
      {el.type === "image" && <ImageProps el={el} />}
      {el.type === "shape" && <ShapeProps el={el} />}
      {el.type === "divider" && <DividerProps el={el} />}
      {el.type === "qr" && <QrProps el={el} />}
      {el.type === "table" && <TableProps el={el} />}
    </div>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <Label className="mb-1 block text-xs">{label}</Label>
      {children}
    </div>
  );
}

function ColorField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-input bg-background/60 px-2 py-1.5">
      <input
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
        aria-label="Color"
      />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent font-mono text-xs uppercase outline-none"
      />
    </div>
  );
}

function NumberField({
  value,
  onChange,
  min,
  step = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  step?: number;
}) {
  return (
    <Input
      type="number"
      value={Math.round(value)}
      min={min}
      step={step}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-8 text-xs"
    />
  );
}

function IconToggle({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "flex h-8 flex-1 items-center justify-center rounded-md border transition-colors",
        active
          ? "border-primary bg-primary/10 text-primary"
          : "border-border text-muted-foreground hover:border-primary/40",
      )}
    >
      {children}
    </button>
  );
}

function CommonHeader({ el }: { el: EditorElement }) {
  const { updateElements, duplicateSelected, removeSelected, reorder } =
    useEditor();
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Input
          value={el.name}
          onChange={(e) => updateElements([el.id], { name: e.target.value })}
          className="h-8 text-xs font-medium"
        />
      </div>
      <div className="flex gap-1.5">
        <IconToggle
          active={el.locked}
          onClick={() => updateElements([el.id], { locked: !el.locked })}
          title={el.locked ? "Unlock" : "Lock"}
        >
          {el.locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
        </IconToggle>
        <IconToggle
          active={!el.visible}
          onClick={() => updateElements([el.id], { visible: !el.visible })}
          title={el.visible ? "Hide" : "Show"}
        >
          {el.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </IconToggle>
        <IconToggle active={false} onClick={() => reorder(el.id, "front")} title="Bring to front">
          <BringToFront className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={false} onClick={() => reorder(el.id, "back")} title="Send to back">
          <SendToBack className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={false} onClick={duplicateSelected} title="Duplicate">
          <Copy className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={false} onClick={removeSelected} title="Delete">
          <Trash2 className="h-4 w-4" />
        </IconToggle>
      </div>
    </div>
  );
}

function TransformControls({
  el,
  docW,
  docH,
}: {
  el: EditorElement;
  docW: number;
  docH: number;
}) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<EditorElement>) => updateElements([el.id], patch);

  const alignH = (mode: "left" | "center" | "right") => {
    const x = mode === "left" ? 0 : mode === "center" ? (docW - el.w) / 2 : docW - el.w;
    set({ x });
  };
  const alignV = (mode: "top" | "middle" | "bottom") => {
    const y =
      mode === "top" ? 0 : mode === "middle" ? (docH - el.h) / 2 : docH - el.h;
    set({ y });
  };

  return (
    <Group title="Transform">
      <div className="grid grid-cols-2 gap-2">
        <Field label="X">
          <NumberField value={el.x} onChange={(v) => set({ x: v })} />
        </Field>
        <Field label="Y">
          <NumberField value={el.y} onChange={(v) => set({ y: v })} />
        </Field>
        <Field label="Width">
          <NumberField value={el.w} min={4} onChange={(v) => set({ w: v })} />
        </Field>
        <Field label="Height">
          <NumberField value={el.h} min={4} onChange={(v) => set({ h: v })} />
        </Field>
      </div>
      <Field label={`Opacity · ${Math.round(el.opacity * 100)}%`}>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={el.opacity}
          onChange={(e) => set({ opacity: Number(e.target.value) })}
          className="w-full accent-[hsl(var(--primary))]"
        />
      </Field>
      <div className="space-y-1.5">
        <Label className="text-xs">Align to canvas</Label>
        <div className="flex gap-1.5">
          <IconToggle active={false} onClick={() => alignH("left")} title="Left">
            <AlignStartVertical className="h-4 w-4" />
          </IconToggle>
          <IconToggle active={false} onClick={() => alignH("center")} title="Center">
            <AlignCenterVertical className="h-4 w-4" />
          </IconToggle>
          <IconToggle active={false} onClick={() => alignH("right")} title="Right">
            <AlignEndVertical className="h-4 w-4" />
          </IconToggle>
          <IconToggle active={false} onClick={() => alignV("top")} title="Top">
            <AlignStartHorizontal className="h-4 w-4" />
          </IconToggle>
          <IconToggle active={false} onClick={() => alignV("middle")} title="Middle">
            <AlignCenterHorizontal className="h-4 w-4" />
          </IconToggle>
          <IconToggle active={false} onClick={() => alignV("bottom")} title="Bottom">
            <AlignEndHorizontal className="h-4 w-4" />
          </IconToggle>
        </div>
      </div>
    </Group>
  );
}

/**
 * The built-in font list plus, when the element uses a family that came from
 * an imported document, that family itself — otherwise the dropdown would not
 * reflect the text's real font.
 */
function fontOptionsFor(current: string) {
  if (!current || FONT_OPTIONS.some((f) => f.value === current)) {
    return FONT_OPTIONS;
  }
  const label = (current.split(",")[0] ?? current).replace(/['"]/g, "").trim();
  return [
    { label: `${label} (from file)`, value: current },
    ...FONT_OPTIONS,
  ];
}

function TextProps({ el }: { el: TextElement }) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<TextElement>) => updateElements([el.id], patch);

  // For an imported field, editing content should mask the original beneath it
  // (paper fill) when there's text, reveal the original when emptied, and grow
  // the field so a longer value isn't clipped.
  const setContent = (value: string) => {
    if (el.isField) {
      const grow = value.trim() ? fitTextPatch(el, value) : {};
      set({
        content: value,
        backgroundColor: value.trim() ? el.maskColor ?? null : null,
        ...grow,
      });
    } else {
      set({ content: value });
    }
  };

  return (
    <Group title="Text">
      {el.isField && el.recognizedText && el.content === "" && (
        <div className="rounded-lg border border-dashed border-border bg-muted/40 p-2.5 text-xs">
          <p className="mb-1 text-muted-foreground">
            Original text kept from your image:
          </p>
          <p className="mb-2 font-medium">&ldquo;{el.recognizedText}&rdquo;</p>
          <Button
            size="sm"
            variant="outline"
            className="h-7 w-full text-xs"
            onClick={() => setContent(el.recognizedText ?? "")}
          >
            <RefreshCw className="h-3.5 w-3.5" /> Edit this value
          </Button>
        </div>
      )}
      <Field label="Content">
        <Textarea
          value={el.content}
          onChange={(e) => setContent(e.target.value)}
          rows={2}
          placeholder={
            el.isField ? el.recognizedText || "Type to replace…" : undefined
          }
          className="text-xs"
        />
      </Field>
      <Field label="Font">
        <Select
          value={el.fontFamily}
          onChange={(e) => set({ fontFamily: e.target.value })}
          className="h-8 text-xs"
        >
          {fontOptionsFor(el.fontFamily).map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Size">
          <NumberField value={el.fontSize} min={6} onChange={(v) => set({ fontSize: v })} />
        </Field>
        <Field label="Weight">
          <Select
            value={String(el.fontWeight)}
            onChange={(e) => set({ fontWeight: Number(e.target.value) })}
            className="h-8 text-xs"
          >
            {[300, 400, 500, 600, 700, 800].map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="flex gap-1.5">
        <IconToggle
          active={el.fontWeight >= 700}
          onClick={() => set({ fontWeight: el.fontWeight >= 700 ? 400 : 700 })}
          title="Bold"
        >
          <Bold className="h-4 w-4" />
        </IconToggle>
        <IconToggle
          active={el.fontStyle === "italic"}
          onClick={() =>
            set({ fontStyle: el.fontStyle === "italic" ? "normal" : "italic" })
          }
          title="Italic"
        >
          <Italic className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={el.align === "left"} onClick={() => set({ align: "left" })} title="Left">
          <AlignLeft className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={el.align === "center"} onClick={() => set({ align: "center" })} title="Center">
          <AlignCenter className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={el.align === "right"} onClick={() => set({ align: "right" })} title="Right">
          <AlignRight className="h-4 w-4" />
        </IconToggle>
        <IconToggle
          active={el.align === "justify"}
          onClick={() => set({ align: "justify" })}
          title="Justify"
        >
          <AlignJustify className="h-4 w-4" />
        </IconToggle>
      </div>

      <div className="flex gap-1.5">
        <IconToggle
          active={!!el.underline}
          onClick={() => set({ underline: !el.underline })}
          title="Underline"
        >
          <Underline className="h-4 w-4" />
        </IconToggle>
        <IconToggle
          active={!!el.strikethrough}
          onClick={() => set({ strikethrough: !el.strikethrough })}
          title="Strikethrough"
        >
          <Strikethrough className="h-4 w-4" />
        </IconToggle>
        <IconToggle
          active={(el.verticalAlign ?? "middle") === "top"}
          onClick={() => set({ verticalAlign: "top" })}
          title="Align text top"
        >
          <AlignStartHorizontal className="h-4 w-4" />
        </IconToggle>
        <IconToggle
          active={(el.verticalAlign ?? "middle") === "middle"}
          onClick={() => set({ verticalAlign: "middle" })}
          title="Align text middle"
        >
          <AlignCenterHorizontal className="h-4 w-4" />
        </IconToggle>
        <IconToggle
          active={(el.verticalAlign ?? "middle") === "bottom"}
          onClick={() => set({ verticalAlign: "bottom" })}
          title="Align text bottom"
        >
          <AlignEndHorizontal className="h-4 w-4" />
        </IconToggle>
      </div>

      <Field label="Text color">
        <ColorField value={el.color} onChange={(v) => set({ color: v })} />
      </Field>
      <Field label="Letter case">
        <Select
          value={el.textTransform ?? "none"}
          onChange={(e) =>
            set({ textTransform: e.target.value as TextElement["textTransform"] })
          }
          className="h-8 text-xs"
        >
          <option value="none">Normal</option>
          <option value="uppercase">UPPERCASE</option>
          <option value="lowercase">lowercase</option>
          <option value="capitalize">Capitalize</option>
        </Select>
      </Field>
      <Field label={`Line height · ${el.lineHeight.toFixed(2)}`}>
        <input
          type="range"
          min={0.8}
          max={3}
          step={0.05}
          value={el.lineHeight}
          onChange={(e) => set({ lineHeight: Number(e.target.value) })}
          className="w-full accent-[hsl(var(--primary))]"
        />
      </Field>
      <Field label={`Letter spacing · ${el.letterSpacing}px`}>
        <input
          type="range"
          min={-3}
          max={16}
          step={0.5}
          value={el.letterSpacing}
          onChange={(e) => set({ letterSpacing: Number(e.target.value) })}
          className="w-full accent-[hsl(var(--primary))]"
        />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Padding">
          <NumberField value={el.padding} min={0} onChange={(v) => set({ padding: v })} />
        </Field>
        <Field label="Radius">
          <NumberField value={el.borderRadius} min={0} onChange={(v) => set({ borderRadius: v })} />
        </Field>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-xs">Wrap text</Label>
          <p className="text-[10px] text-muted-foreground">
            Off keeps everything on one line
          </p>
        </div>
        <Switch
          checked={el.wrap !== false}
          onCheckedChange={(v) => set({ wrap: v })}
        />
      </div>
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-xs">Shrink to fit</Label>
          <p className="text-[10px] text-muted-foreground">
            Auto-reduce size so text fits the box
          </p>
        </div>
        <Switch
          checked={!!el.autoFit}
          onCheckedChange={(v) => set({ autoFit: v })}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Background fill</Label>
        <Switch
          checked={el.backgroundColor !== null}
          onCheckedChange={(v) => set({ backgroundColor: v ? "#eef2ff" : null })}
        />
      </div>
      {el.backgroundColor !== null && (
        <ColorField value={el.backgroundColor} onChange={(v) => set({ backgroundColor: v })} />
      )}

      <div className="flex items-center justify-between">
        <Label className="text-xs">Text shadow</Label>
        <Switch
          checked={!!el.shadow}
          onCheckedChange={(v) =>
            set({
              shadow: v ? { x: 0, y: 2, blur: 6, color: "#00000055" } : null,
            })
          }
        />
      </div>
      {el.shadow && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Field label="X">
              <NumberField
                value={el.shadow.x}
                onChange={(v) => set({ shadow: { ...el.shadow!, x: v } })}
              />
            </Field>
            <Field label="Y">
              <NumberField
                value={el.shadow.y}
                onChange={(v) => set({ shadow: { ...el.shadow!, y: v } })}
              />
            </Field>
            <Field label="Blur">
              <NumberField
                value={el.shadow.blur}
                min={0}
                onChange={(v) => set({ shadow: { ...el.shadow!, blur: v } })}
              />
            </Field>
          </div>
          <Field label="Shadow color">
            <ColorField
              value={el.shadow.color.slice(0, 7)}
              onChange={(v) => set({ shadow: { ...el.shadow!, color: v } })}
            />
          </Field>
        </>
      )}
    </Group>
  );
}

function ImageProps({ el }: { el: ImageElement }) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<ImageElement>) => updateElements([el.id], patch);

  function replace(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image too large (max 2MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set({ src: reader.result as string });
    reader.readAsDataURL(file);
  }

  return (
    <Group title={el.isLogo ? "Logo" : "Image"}>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border py-3 text-xs font-medium hover:border-primary/40">
        <Upload className="h-4 w-4" /> Replace image
        <input type="file" accept="image/*" className="hidden" onChange={replace} />
      </label>
      <Field label="Fit">
        <Select
          value={el.objectFit}
          onChange={(e) => set({ objectFit: e.target.value as "cover" | "contain" })}
          className="h-8 text-xs"
        >
          <option value="contain">Contain</option>
          <option value="cover">Cover</option>
        </Select>
      </Field>
      <Field label="Corner radius">
        <NumberField value={el.borderRadius} min={0} onChange={(v) => set({ borderRadius: v })} />
      </Field>
    </Group>
  );
}

function ShapeProps({ el }: { el: ShapeElement }) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<ShapeElement>) => updateElements([el.id], patch);
  return (
    <Group title="Shape">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Gradient fill</Label>
        <Switch
          checked={!!el.gradient}
          onCheckedChange={(v) =>
            set({
              gradient: v
                ? { from: el.fill, to: "#22d3ee", angle: 135 }
                : null,
            })
          }
        />
      </div>
      {el.gradient ? (
        <>
          <Field label="From">
            <ColorField
              value={el.gradient.from}
              onChange={(v) => set({ gradient: { ...el.gradient!, from: v } })}
            />
          </Field>
          <Field label="To">
            <ColorField
              value={el.gradient.to}
              onChange={(v) => set({ gradient: { ...el.gradient!, to: v } })}
            />
          </Field>
          <Field label="Angle">
            <NumberField
              value={el.gradient.angle}
              onChange={(v) => set({ gradient: { ...el.gradient!, angle: v } })}
            />
          </Field>
        </>
      ) : (
        <Field label="Fill">
          <ColorField value={el.fill} onChange={(v) => set({ fill: v })} />
        </Field>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Field label="Border width">
          <NumberField value={el.borderWidth} min={0} onChange={(v) => set({ borderWidth: v })} />
        </Field>
        <Field label="Radius">
          <NumberField value={el.borderRadius} min={0} onChange={(v) => set({ borderRadius: v })} />
        </Field>
      </div>
      {el.borderWidth > 0 && (
        <Field label="Border color">
          <ColorField value={el.borderColor} onChange={(v) => set({ borderColor: v })} />
        </Field>
      )}
      <div className="flex items-center justify-between">
        <Label className="text-xs">Shadow</Label>
        <Switch checked={el.shadow} onCheckedChange={(v) => set({ shadow: v })} />
      </div>
    </Group>
  );
}

function DividerProps({ el }: { el: DividerElement }) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<DividerElement>) => updateElements([el.id], patch);
  return (
    <Group title="Divider">
      <Field label="Color">
        <ColorField value={el.color} onChange={(v) => set({ color: v })} />
      </Field>
      <Field label="Thickness">
        <NumberField value={el.thickness} min={1} onChange={(v) => set({ thickness: v })} />
      </Field>
    </Group>
  );
}

function QrProps({ el }: { el: QrElement }) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<QrElement>) => updateElements([el.id], patch);
  return (
    <Group title="QR code">
      {el.isPlaceholder && (
        <p className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-2.5 py-2 text-xs text-amber-600 dark:text-amber-400">
          <RefreshCw className="h-3.5 w-3.5" /> Detected placeholder — set your own value.
        </p>
      )}
      <Field label="Value / URL">
        <Input
          value={el.value}
          onChange={(e) => set({ value: e.target.value })}
          className="h-8 text-xs"
        />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Foreground">
          <ColorField value={el.fg} onChange={(v) => set({ fg: v })} />
        </Field>
        <Field label="Background">
          <ColorField value={el.bg} onChange={(v) => set({ bg: v })} />
        </Field>
      </div>
    </Group>
  );
}

function TableProps({ el }: { el: TableElement }) {
  const { updateElements } = useEditor();
  const set = (patch: Partial<TableElement>) => updateElements([el.id], patch);

  function resize(rows: number, cols: number) {
    const cells: string[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: string[] = [];
      for (let c = 0; c < cols; c++) {
        row.push(el.cells[r]?.[c] ?? "");
      }
      cells.push(row);
    }
    set({ rows, cols, cells });
  }

  return (
    <Group title="Table">
      <div className="grid grid-cols-2 gap-2">
        <Field label="Rows">
          <NumberField value={el.rows} min={1} onChange={(v) => resize(Math.max(1, v), el.cols)} />
        </Field>
        <Field label="Columns">
          <NumberField value={el.cols} min={1} onChange={(v) => resize(el.rows, Math.max(1, v))} />
        </Field>
      </div>
      <div className="flex items-center justify-between">
        <Label className="text-xs">Header row</Label>
        <Switch checked={el.headerRow} onCheckedChange={(v) => set({ headerRow: v })} />
      </div>
      <Field label="Border color">
        <ColorField value={el.borderColor} onChange={(v) => set({ borderColor: v })} />
      </Field>
      <Field label="Cells">
        <div className="space-y-1">
          {el.cells.map((row, r) => (
            <div key={r} className="flex gap-1">
              {row.map((cell, c) => (
                <input
                  key={c}
                  value={cell}
                  onChange={(e) => {
                    const cells = el.cells.map((rr) => [...rr]);
                    cells[r][c] = e.target.value;
                    set({ cells });
                  }}
                  className="w-full min-w-0 rounded border border-input bg-background/60 px-1.5 py-1 text-[11px] outline-none focus:border-primary/50"
                />
              ))}
            </div>
          ))}
        </div>
      </Field>
    </Group>
  );
}

function DocumentProps() {
  const { doc, setBackground, mutate } = useEditor();
  return (
    <div className="space-y-5 p-4">
      <Group title="Canvas">
        <div className="grid grid-cols-2 gap-2">
          <Field label="Width">
            <NumberField
              value={doc.width}
              min={100}
              onChange={(v) => mutate((d) => void (d.width = v))}
            />
          </Field>
          <Field label="Height">
            <NumberField
              value={doc.height}
              min={100}
              onChange={(v) => mutate((d) => void (d.height = v))}
            />
          </Field>
        </div>
      </Group>
      <Group title="Background">
        <div className="flex items-center justify-between">
          <Label className="text-xs">Gradient</Label>
          <Switch
            checked={!!doc.background.gradient}
            onCheckedChange={(v) =>
              setBackground({
                gradient: v
                  ? { from: doc.background.color, to: "#22d3ee", angle: 180 }
                  : null,
              })
            }
          />
        </div>
        {doc.background.gradient ? (
          <>
            <Field label="From">
              <ColorField
                value={doc.background.gradient.from}
                onChange={(val) =>
                  setBackground({
                    gradient: { ...doc.background.gradient!, from: val },
                  })
                }
              />
            </Field>
            <Field label="To">
              <ColorField
                value={doc.background.gradient.to}
                onChange={(val) =>
                  setBackground({
                    gradient: { ...doc.background.gradient!, to: val },
                  })
                }
              />
            </Field>
          </>
        ) : (
          <Field label="Color">
            <ColorField
              value={doc.background.color}
              onChange={(v) => setBackground({ color: v })}
            />
          </Field>
        )}
      </Group>
      {doc.background.referenceImage && (
        <Group title="Reference overlay">
          <Field
            label={`Opacity · ${Math.round(doc.background.referenceOpacity * 100)}%`}
          >
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={doc.background.referenceOpacity}
              onChange={(e) =>
                setBackground({ referenceOpacity: Number(e.target.value) })
              }
              className="w-full accent-[hsl(var(--primary))]"
            />
          </Field>
          <p className="text-[11px] text-muted-foreground">
            Your uploaded image is kept as the base layer for an accurate look.
            Lower this to fade it out, or set it to 0% to keep only your
            editable elements.
          </p>
        </Group>
      )}
    </div>
  );
}

function MultiProps({ count }: { count: number }) {
  const { duplicateSelected, removeSelected, doc, selectedIds, updateElements } =
    useEditor();

  const alignLeft = () => {
    const els = doc.elements.filter((e) => selectedIds.includes(e.id));
    const minX = Math.min(...els.map((e) => e.x));
    updateElements(selectedIds, { x: minX });
  };
  const alignTop = () => {
    const els = doc.elements.filter((e) => selectedIds.includes(e.id));
    const minY = Math.min(...els.map((e) => e.y));
    updateElements(selectedIds, { y: minY });
  };

  return (
    <div className="space-y-4 p-4">
      <p className="text-sm font-medium">{count} elements selected</p>
      <div className="flex gap-1.5">
        <IconToggle active={false} onClick={alignLeft} title="Align left">
          <AlignStartVertical className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={false} onClick={alignTop} title="Align top">
          <AlignStartHorizontal className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={false} onClick={duplicateSelected} title="Duplicate">
          <Copy className="h-4 w-4" />
        </IconToggle>
        <IconToggle active={false} onClick={removeSelected} title="Delete">
          <Trash2 className="h-4 w-4" />
        </IconToggle>
      </div>
    </div>
  );
}
