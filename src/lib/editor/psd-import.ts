/**
 * PSD import.
 *
 * Reads a layered Photoshop document and maps its layers onto editor
 * elements. Unlike a flat raster import, everything here comes from authored
 * layer data already present in the file — text layers carry their own
 * string, font, size and colour, so nothing has to be inferred from pixels.
 *
 * Supported: text layers, raster/image layers, groups (flattened in place),
 * layer visibility, opacity and position. Adjustment layers, layer effects,
 * masks and smart-object contents are rasterised by Photoshop into the layer
 * preview where available, and otherwise skipped.
 */

import type { Layer, Psd, Color } from "ag-psd";
import type {
  EditorDoc,
  EditorElement,
  TextElement,
  ImageElement,
  TextAlign,
} from "./types";
import { newId } from "./types";
import { measureLineWidth, type FontSpec } from "./measure";
import { parsePostScriptFont, buildFontStack, isFontAvailable } from "./fonts";

export interface PsdImportProgress {
  stage: "reading" | "mapping" | "done";
  message: string;
  progress: number;
}

export interface PsdImportResult {
  doc: EditorDoc;
  /** Layers that could not be represented, for an honest post-import report. */
  skipped: string[];
  textLayers: number;
  imageLayers: number;
  /**
   * Families the PSD asks for that are not installed on this machine, so the
   * browser is falling back. Text still carries the real family name, so it
   * renders correctly anywhere the font is present.
   */
  substitutedFonts: string[];
}

const DEFAULT_FONT = "var(--font-sans)";

/**
 * Resolve a PSD font to a CSS stack that leads with the document's own family,
 * so text renders in the actual font whenever it is available on the machine,
 * and degrades to a matching generic otherwise.
 */
function resolveFont(
  name: string | undefined,
  availability: Map<string, boolean>,
): {
  stack: string;
  family: string;
  weight: number | null;
  style: "normal" | "italic" | null;
  available: boolean;
} {
  const parsed = parsePostScriptFont(name);
  if (!parsed.family) {
    return { stack: DEFAULT_FONT, family: "", weight: null, style: null, available: true };
  }

  let available = availability.get(parsed.family);
  if (available === undefined) {
    available = isFontAvailable(parsed.family);
    availability.set(parsed.family, available);
  }

  return {
    stack: buildFontStack(parsed.family),
    family: parsed.family,
    weight: parsed.weight,
    style: parsed.style,
    available,
  };
}

function colorToHex(color?: Color): string {
  if (!color) return "#000000";
  const c = color as Record<string, number>;
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const hex = (n: number) => clamp(n).toString(16).padStart(2, "0");
  if ("r" in c && "g" in c && "b" in c) {
    return `#${hex(c.r)}${hex(c.g)}${hex(c.b)}`;
  }
  // Grayscale
  if ("k" in c && Object.keys(c).length === 1) {
    const v = 255 - clamp(c.k);
    return `#${hex(v)}${hex(v)}${hex(v)}`;
  }
  return "#000000";
}

function mapAlign(j?: string): TextAlign {
  if (!j) return "left";
  if (j.startsWith("center") || j === "justify-center") return "center";
  if (j.startsWith("right") || j === "justify-right") return "right";
  if (j.startsWith("justify")) return "justify";
  return j === "left" ? "left" : "left";
}

function canvasToDataUrl(canvas: HTMLCanvasElement): string | null {
  try {
    if (!canvas.width || !canvas.height) return null;
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

/**
 * Work out the box for a text layer. Photoshop text layers do not always carry
 * usable layer bounds — point text and layers without rasterised pixels can
 * report a zero-size rect — so fall back to the text's own box bounds, then to
 * an estimate from the content and font size. Without this the box collapses
 * and the text renders clipped to a character or two.
 */
function resolveTextBox(
  layer: Layer,
  docWidth: number,
  fontSize: number,
  lineHeight: number,
  content: string,
  font: FontSpec,
): { left: number; top: number; w: number; h: number; estimated: boolean } {
  const left = layer.left ?? 0;
  const top = layer.top ?? 0;
  let w = (layer.right ?? 0) - left;
  let h = (layer.bottom ?? 0) - top;

  // Text's own box bounds (set for box/area text).
  const bb = layer.text?.boxBounds;
  if ((w <= 1 || h <= 1) && bb && bb.length === 4 && bb[2] - bb[0] > 1) {
    w = bb[2] - bb[0];
    h = bb[3] - bb[1];
  }

  // Unit-based bounds, when present.
  const ub = layer.text?.bounds ?? layer.text?.boundingBox;
  if ((w <= 1 || h <= 1) && ub) {
    const val = (u: unknown) =>
      typeof u === "number"
        ? u
        : ((u as { value?: number } | undefined)?.value ?? 0);
    const uw = val(ub.right) - val(ub.left);
    const uh = val(ub.bottom) - val(ub.top);
    if (uw > 1) {
      w = uw;
      h = uh;
    }
  }

  if (w > 1 && h > 1) {
    return {
      left,
      top,
      w: Math.round(w),
      h: Math.round(Math.max(h, fontSize * lineHeight)),
      estimated: false,
    };
  }

  // Estimate: measure the actual rendered text so the box is wide enough for
  // the real glyphs. A character-count guess under-estimates for wide fonts
  // and forces needless wrapping.
  const lines = (content || " ").split("\n");
  const widest = Math.max(
    1,
    ...lines.map((l) => measureLineWidth(l, font)),
  );
  const maxW = Math.max(80, docWidth - left);
  const estW = Math.min(Math.max(60, Math.ceil(widest) + 12), maxW);

  // How many display lines each source line needs at that width.
  const totalLines = lines.reduce((sum, l) => {
    const lw = measureLineWidth(l, font);
    return sum + Math.max(1, Math.ceil(lw / Math.max(1, estW - 12)));
  }, 0);

  return {
    left,
    top,
    w: estW,
    h: Math.round(totalLines * fontSize * lineHeight) + 6,
    estimated: true,
  };
}

interface MapContext {
  elements: EditorElement[];
  skipped: string[];
  substituted: Set<string>;
  textCount: number;
  imageCount: number;
  z: number;
  docWidth: number;
  /** Cache of family -> renderable, so each font is probed once. */
  availability: Map<string, boolean>;
}

function mapLayer(layer: Layer, ctx: MapContext, parentHidden: boolean) {
  const hidden = parentHidden || layer.hidden === true;

  // Groups: recurse, keeping child layers as individual editable elements.
  if (layer.children && layer.children.length) {
    for (const child of layer.children) {
      mapLayer(child, ctx, hidden);
    }
    return;
  }

  const left = layer.left ?? 0;
  const top = layer.top ?? 0;
  const width = Math.max(1, (layer.right ?? 0) - left);
  const height = Math.max(1, (layer.bottom ?? 0) - top);
  const opacity = layer.opacity === undefined ? 1 : layer.opacity;
  const name = layer.name || "Layer";

  // Text layer -> editable text element, using the authored metadata.
  if (layer.text) {
    const style = layer.text.style ?? {};
    const resolved = resolveFont(style.font?.name, ctx.availability);
    const family = resolved.stack;
    if (resolved.family && !resolved.available) {
      ctx.substituted.add(resolved.family);
    }

    // Photoshop stores size in points at the document's transform scale.
    const scale = layer.text.transform?.[0] ?? 1;
    const fontSize = Math.max(
      6,
      Math.round((style.fontSize ?? 16) * (Number.isFinite(scale) ? scale : 1)),
    );
    const leading = style.leading;
    const lineHeight =
      leading && fontSize ? Math.max(0.8, leading / fontSize) : 1.25;

    const content = (layer.text.text ?? "").replace(/\r/g, "\n");
    // Weight and slant come from the font's own PostScript name, with
    // Photoshop's faux styling as an override.
    const weight = style.fauxBold ? 700 : (resolved.weight ?? 400);
    const italic: "normal" | "italic" =
      style.fauxItalic || resolved.style === "italic" ? "italic" : "normal";
    const tracking = style.tracking ? (style.tracking / 1000) * fontSize : 0;
    const boxed = resolveTextBox(
      layer,
      ctx.docWidth,
      fontSize,
      lineHeight,
      content,
      {
        fontFamily: family,
        fontSize,
        fontWeight: weight,
        fontStyle: italic,
        letterSpacing: tracking,
      },
    );

    const el: TextElement = {
      id: newId(),
      type: "text",
      name,
      x: boxed.left,
      y: boxed.top,
      w: boxed.w,
      h: boxed.h,
      rotation: 0,
      opacity,
      locked: false,
      visible: !hidden,
      zIndex: ctx.z++,
      content,
      fontFamily: family,
      fontSize,
      fontWeight: weight,
      fontStyle: italic,
      color: colorToHex(style.fillColor),
      align: mapAlign(layer.text.paragraphStyle?.justification),
      lineHeight,
      letterSpacing: tracking,
      backgroundColor: null,
      padding: 0,
      borderRadius: 0,
      verticalAlign: "top",
      // Wrap for area text, and whenever the box was estimated (the estimate
      // is sized for wrapped lines, so this keeps everything visible).
      wrap: layer.text.shapeType === "box" || boxed.estimated,
      autoFit: false,
      textTransform: "none",
      underline: !!style.underline,
      strikethrough: !!style.strikethrough,
      shadow: null,
    };
    ctx.elements.push(el);
    ctx.textCount++;
    return;
  }

  // Raster layer (including rasterised shapes and smart-object previews).
  if (layer.canvas) {
    const src = canvasToDataUrl(layer.canvas);
    if (!src) {
      ctx.skipped.push(name);
      return;
    }
    const el: ImageElement = {
      id: newId(),
      type: "image",
      name,
      x: left,
      y: top,
      w: width,
      h: height,
      rotation: 0,
      opacity,
      locked: false,
      visible: !hidden,
      zIndex: ctx.z++,
      src,
      objectFit: "contain",
      borderRadius: 0,
    };
    ctx.elements.push(el);
    ctx.imageCount++;
    return;
  }

  // Nothing renderable (adjustment layer, empty layer, unsupported effect).
  ctx.skipped.push(name);
}

export async function buildDocFromPsd(
  file: File,
  onProgress?: (p: PsdImportProgress) => void,
): Promise<PsdImportResult> {
  onProgress?.({
    stage: "reading",
    message: "Reading PSD layers…",
    progress: 0.15,
  });

  const { readPsd } = await import("ag-psd");
  const buffer = await file.arrayBuffer();

  let psd: Psd;
  try {
    psd = readPsd(buffer, {
      skipCompositeImageData: true,
      skipThumbnail: true,
      useImageData: false,
    });
  } catch (e) {
    throw new Error(
      e instanceof Error && /signature|not a psd/i.test(e.message)
        ? "That file doesn't look like a valid PSD or PSB."
        : "Could not read that PSD. It may use features this importer can't parse.",
    );
  }

  onProgress?.({
    stage: "mapping",
    message: "Converting layers into editable elements…",
    progress: 0.7,
  });

  const ctx: MapContext = {
    elements: [],
    skipped: [],
    substituted: new Set(),
    textCount: 0,
    imageCount: 0,
    z: 1,
    docWidth: psd.width,
    availability: new Map(),
  };

  // PSD children are ordered bottom-to-top, which matches our paint order.
  for (const layer of psd.children ?? []) {
    mapLayer(layer, ctx, false);
  }

  const doc: EditorDoc = {
    width: psd.width,
    height: psd.height,
    background: {
      color: "#ffffff",
      gradient: null,
      referenceImage: null,
      referenceOpacity: 0,
    },
    elements: ctx.elements,
  };

  onProgress?.({ stage: "done", message: "Template ready", progress: 1 });

  return {
    doc,
    skipped: ctx.skipped,
    textLayers: ctx.textCount,
    imageLayers: ctx.imageCount,
    substitutedFonts: [...ctx.substituted],
  };
}
