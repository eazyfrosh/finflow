/**
 * Lightweight, dependency-free computer-vision helpers used by the
 * "Import Template" pipeline. Everything here runs on a <canvas> in the
 * browser — no network calls — so it works even when the OCR engine
 * cannot be loaded.
 */

export interface AnalysisBox {
  /** Normalized coordinates in [0, 1] relative to the analyzed image. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Estimated text/ink color of the region. */
  color: string;
  /** Estimated local background ("paper") color behind the text. */
  paperColor: string;
  /** Best-guess font family class of the region. */
  fontClass: "mono" | "serif" | "sans";
  density: number;
}

export interface VisionResult {
  width: number;
  height: number;
  aspect: number;
  background: string;
  gradient: { from: string; to: string; angle: number } | null;
  palette: string[];
  textBoxes: AnalysisBox[];
  qrBoxes: AnalysisBox[];
  logoBoxes: AnalysisBox[];
}

const MAX_DIM = 1000;

export async function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const h = (n: number) => clamp(n).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

export interface ImageStats {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

export function getImageStats(img: HTMLImageElement): ImageStats {
  const scale = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  return { width, height, data };
}

function pixel(stats: ImageStats, x: number, y: number): [number, number, number] {
  const i = (y * stats.width + x) * 4;
  return [stats.data[i], stats.data[i + 1], stats.data[i + 2]];
}

function detectBackground(stats: ImageStats): {
  background: string;
  gradient: { from: string; to: string; angle: number } | null;
} {
  const { width, height } = stats;
  const counts = new Map<string, number>();
  const step = Math.max(1, Math.round(Math.min(width, height) / 60));

  // Sample the border ring — most documents have a uniform margin.
  const sample = (x: number, y: number) => {
    const [r, g, b] = pixel(stats, x, y);
    // Quantize to reduce noise.
    const key = `${Math.round(r / 16)},${Math.round(g / 16)},${Math.round(b / 16)}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  };
  for (let x = 0; x < width; x += step) {
    sample(x, 0);
    sample(x, height - 1);
    sample(x, Math.min(height - 1, 2));
  }
  for (let y = 0; y < height; y += step) {
    sample(0, y);
    sample(width - 1, y);
  }

  let bestKey = "16,16,16";
  let best = 0;
  for (const [k, v] of counts) {
    if (v > best) {
      best = v;
      bestKey = k;
    }
  }
  const [qr, qg, qb] = bestKey.split(",").map((n) => parseInt(n, 10) * 16);
  const background = rgbToHex(qr, qg, qb);

  // Gradient detection: average the top strip vs the bottom strip.
  const avgStrip = (y0: number, y1: number) => {
    let r = 0,
      g = 0,
      b = 0,
      n = 0;
    for (let y = y0; y < y1; y += step) {
      for (let x = 0; x < width; x += step) {
        const [pr, pg, pb] = pixel(stats, x, y);
        r += pr;
        g += pg;
        b += pb;
        n++;
      }
    }
    return [r / n, g / n, b / n] as const;
  };
  const top = avgStrip(0, Math.max(1, Math.round(height * 0.18)));
  const mid = avgStrip(Math.round(height * 0.42), Math.round(height * 0.58));
  const bottom = avgStrip(Math.round(height * 0.82), height);
  const diff =
    Math.abs(top[0] - bottom[0]) +
    Math.abs(top[1] - bottom[1]) +
    Math.abs(top[2] - bottom[2]);

  // A true gradient transitions smoothly: the middle strip should sit roughly
  // halfway between top and bottom. A solid coloured header (top differs, mid
  // and bottom match) fails this test and is treated as a solid background.
  const midDelta =
    Math.abs(mid[0] - (top[0] + bottom[0]) / 2) +
    Math.abs(mid[1] - (top[1] + bottom[1]) / 2) +
    Math.abs(mid[2] - (top[2] + bottom[2]) / 2);

  const gradient =
    diff > 60 && midDelta < diff * 0.4
      ? {
          from: rgbToHex(top[0], top[1], top[2]),
          to: rgbToHex(bottom[0], bottom[1], bottom[2]),
          angle: 180,
        }
      : null;

  return { background, gradient };
}

function detectPalette(stats: ImageStats, exclude: string): string[] {
  const { width, height, data } = stats;
  const counts = new Map<string, number>();
  const step = 3;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      const r = data[i],
        g = data[i + 1],
        b = data[i + 2];
      // Skip near-white and near-black; we want saturated brand colors.
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      if (sat < 0.25 || max < 40) continue;
      const key = `${Math.round(r / 24)},${Math.round(g / 24)},${Math.round(b / 24)}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => {
      const [r, g, b] = k.split(",").map((n) => parseInt(n, 10) * 24);
      return rgbToHex(r, g, b);
    })
    .filter((c) => c !== exclude);
}

/** Row/column projection segmentation to find text-like blocks. */
/**
 * Best-guess font family class from the glyph pixels of one text region.
 * Monospace is detected from uniform character pitch (common on receipts);
 * serif from stroke-width contrast plus baseline terminal density; otherwise
 * sans. Only affects a field once the user edits it, so it is conservative.
 */
function classifyFont(
  ink: Uint8Array,
  width: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): "mono" | "serif" | "sans" {
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 24 || h < 6) return "sans";

  // Column ink profile → character segment centers.
  const col = new Array(w).fill(0);
  let maxCol = 0;
  for (let x = 0; x < w; x++) {
    let c = 0;
    for (let y = y0; y < y1; y++) c += ink[y * width + (x0 + x)];
    col[x] = c;
    if (c > maxCol) maxCol = c;
  }
  const thr = maxCol * 0.12;
  const centers: number[] = [];
  let seg = -1;
  for (let i = 0; i < w; i++) {
    const active = col[i] > thr;
    if (active && seg === -1) seg = i;
    if (!active && seg !== -1) {
      centers.push((seg + i - 1) / 2);
      seg = -1;
    }
  }
  if (seg !== -1) centers.push((seg + w - 1) / 2);

  // Monospace: a strong, consistent advance between consecutive characters.
  // Kept strict so proportional text is never wrongly monospaced — it's more
  // jarring to force mono on a proportional field than to miss a mono one.
  if (centers.length >= 6) {
    const adv: number[] = [];
    for (let i = 1; i < centers.length; i++) adv.push(centers[i] - centers[i - 1]);
    const sorted = [...adv].sort((a, b) => a - b);
    const med = sorted[Math.floor(sorted.length / 2)] || 1;
    const kept = adv.filter((a) => a >= med * 0.5 && a <= med * 1.6);
    if (kept.length >= 5) {
      const mean = kept.reduce((s, v) => s + v, 0) / kept.length;
      const varc = kept.reduce((s, v) => s + (v - mean) ** 2, 0) / kept.length;
      if (Math.sqrt(varc) / (mean || 1) < 0.19) return "mono";
    }
  }

  // Serif: high stroke-width contrast and/or heavy baseline/cap terminals.
  let serifSignals = 0;
  const runWidths: number[] = [];
  for (let y = y0; y < y1; y++) {
    let run = 0;
    for (let x = x0; x < x1; x++) {
      if (ink[y * width + x]) run++;
      else if (run > 0) {
        runWidths.push(run);
        run = 0;
      }
    }
    if (run > 0) runWidths.push(run);
  }
  if (runWidths.length > 10) {
    const mean = runWidths.reduce((s, v) => s + v, 0) / runWidths.length;
    const varc = runWidths.reduce((s, v) => s + (v - mean) ** 2, 0) / runWidths.length;
    if (Math.sqrt(varc) / (mean || 1) > 0.8) serifSignals++;
  }
  const bandRows = (ya: number, yb: number) => {
    let c = 0;
    for (let y = ya; y < yb; y++)
      for (let x = x0; x < x1; x++) c += ink[y * width + x];
    return c;
  };
  const band = Math.max(1, Math.round(h * 0.14));
  const avgRow = bandRows(y0, y1) / h;
  if (
    avgRow > 0 &&
    (bandRows(y1 - band, y1) / band / avgRow > 1.45 ||
      bandRows(y0, y0 + band) / band / avgRow > 1.45)
  ) {
    serifSignals++;
  }
  return serifSignals >= 2 ? "serif" : "sans";
}

function detectTextBoxes(stats: ImageStats, bgHex: string): AnalysisBox[] {
  const { width, height, data } = stats;
  const bg = hexToRgb(bgHex);
  const bgLum = luminance(bg[0], bg[1], bg[2]);
  const threshold = 48;

  // Build an ink mask (1 where pixel differs strongly from background).
  const ink = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const lum = luminance(data[i], data[i + 1], data[i + 2]);
      ink[y * width + x] = Math.abs(lum - bgLum) > threshold ? 1 : 0;
    }
  }

  // Horizontal bands: rows with enough ink.
  const rowInk = new Array(height).fill(0);
  for (let y = 0; y < height; y++) {
    let c = 0;
    for (let x = 0; x < width; x++) c += ink[y * width + x];
    rowInk[y] = c;
  }
  const rowThresh = width * 0.008;
  const bands: Array<[number, number]> = [];
  let start = -1;
  for (let y = 0; y < height; y++) {
    const active = rowInk[y] > rowThresh;
    if (active && start === -1) start = y;
    if (!active && start !== -1) {
      if (y - start > 4) bands.push([start, y]);
      start = -1;
    }
  }
  if (start !== -1) bands.push([start, height]);

  const boxes: AnalysisBox[] = [];
  for (const [y0, y1] of bands) {
    // Within each band, split into blocks by columns with ink.
    const colInk = new Array(width).fill(0);
    for (let x = 0; x < width; x++) {
      let c = 0;
      for (let y = y0; y < y1; y++) c += ink[y * width + x];
      colInk[x] = c;
    }
    const gap = Math.max(6, Math.round(width * 0.03));
    let cs = -1;
    let lastActive = -1;
    const flush = (x0: number, x1: number) => {
      if (x1 - x0 < 6) return;
      // Average ink color for text color; majority non-ink color for paper.
      let r = 0,
        g = 0,
        b = 0,
        n = 0;
      const paperCounts = new Map<string, number>();
      // Sample paper a little beyond the glyph box so we catch the margin.
      const py0 = Math.max(0, y0 - 2);
      const py1 = Math.min(height, y1 + 2);
      const px0 = Math.max(0, x0 - 2);
      const px1 = Math.min(width, x1 + 2);
      for (let y = py0; y < py1; y++) {
        for (let x = px0; x < px1; x++) {
          const i = (y * width + x) * 4;
          if (ink[y * width + x] && y >= y0 && y < y1 && x >= x0 && x < x1) {
            r += data[i];
            g += data[i + 1];
            b += data[i + 2];
            n++;
          } else if (!ink[y * width + x]) {
            const key = `${Math.round(data[i] / 12)},${Math.round(data[i + 1] / 12)},${Math.round(data[i + 2] / 12)}`;
            paperCounts.set(key, (paperCounts.get(key) ?? 0) + 1);
          }
        }
      }
      const color = n > 0 ? rgbToHex(Math.round(r / n), Math.round(g / n), Math.round(b / n)) : "#111111";
      let paperKey = "";
      let paperBest = 0;
      for (const [k, v] of paperCounts) {
        if (v > paperBest) {
          paperBest = v;
          paperKey = k;
        }
      }
      const paperColor = paperKey
        ? rgbToHex(...(paperKey.split(",").map((q) => parseInt(q, 10) * 12) as [number, number, number]))
        : "#ffffff";
      const area = (x1 - x0) * (y1 - y0);
      boxes.push({
        x: x0 / width,
        y: y0 / height,
        w: (x1 - x0) / width,
        h: (y1 - y0) / height,
        color,
        paperColor,
        fontClass: classifyFont(ink, width, x0, y0, x1, y1),
        density: n / area,
      });
    };
    for (let x = 0; x < width; x++) {
      const active = colInk[x] > 0;
      if (active) {
        if (cs === -1) cs = x;
        lastActive = x;
      } else if (cs !== -1 && x - lastActive > gap) {
        flush(cs, lastActive + 1);
        cs = -1;
      }
    }
    if (cs !== -1) flush(cs, lastActive + 1);
  }

  // Sort top-to-bottom, then left-to-right.
  return boxes
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .slice(0, 40);
}

/** Heuristic QR detection: near-square, high-density, high local variance. */
function detectQrBoxes(stats: ImageStats, boxes: AnalysisBox[]): AnalysisBox[] {
  return boxes.filter((b) => {
    const ratio = (b.w * stats.width) / (b.h * stats.height);
    const squareish = ratio > 0.75 && ratio < 1.33;
    const bigEnough = b.w > 0.08 && b.h > 0.08;
    return squareish && bigEnough && b.density > 0.35;
  });
}

/** Logos: compact, top-of-document, denser color blocks that aren't QR. */
function detectLogoBoxes(boxes: AnalysisBox[], qr: AnalysisBox[]): AnalysisBox[] {
  const qrSet = new Set(qr);
  return boxes
    .filter((b) => !qrSet.has(b))
    .filter((b) => b.y < 0.25 && b.w < 0.35 && b.h < 0.18 && b.density > 0.2)
    .slice(0, 3);
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) || 0,
    parseInt(h.slice(2, 4), 16) || 0,
    parseInt(h.slice(4, 6), 16) || 0,
  ];
}

export async function analyzeImage(src: string): Promise<VisionResult> {
  const img = await loadImage(src);
  const stats = getImageStats(img);
  const { background, gradient } = detectBackground(stats);
  const palette = detectPalette(stats, background);
  const textBoxes = detectTextBoxes(stats, background);
  const qrBoxes = detectQrBoxes(stats, textBoxes);
  const logoBoxes = detectLogoBoxes(textBoxes, qrBoxes);

  return {
    width: img.width,
    height: img.height,
    aspect: img.width / img.height,
    background,
    gradient,
    palette,
    textBoxes: textBoxes.filter((b) => !qrBoxes.includes(b) && !logoBoxes.includes(b)),
    qrBoxes,
    logoBoxes,
  };
}
