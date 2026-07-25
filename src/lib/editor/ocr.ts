/**
 * OCR wrapper around tesseract.js. Loaded dynamically and entirely optional:
 * when the engine (or its network-hosted assets) is unavailable, callers get
 * `null` and the import pipeline falls back to editable placeholder fields.
 */

export interface OcrWord {
  text: string;
  /** Normalized [0, 1] coordinates relative to the source image. */
  x: number;
  y: number;
  w: number;
  h: number;
  confidence: number;
}

type ProgressFn = (status: string, progress: number) => void;

// Minimal shapes we read from the tesseract result (avoids a hard type dep).
interface TessBBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
interface TessWord {
  text: string;
  confidence: number;
  bbox: TessBBox;
}

export async function runOcr(
  src: string,
  naturalWidth: number,
  naturalHeight: number,
  onProgress?: ProgressFn,
): Promise<OcrWord[] | null> {
  try {
    const Tesseract = await import("tesseract.js");
    const worker = await Tesseract.createWorker("eng", 1, {
      logger: (m: { status: string; progress: number }) => {
        onProgress?.(m.status, m.progress);
      },
    });

    const result = await worker.recognize(src, {}, { blocks: true });
    await worker.terminate();

    const words = collectWords(result.data);
    if (!words.length) return null;

    return words
      .filter((w) => w.text.trim().length > 0)
      .map((w) => ({
        text: w.text,
        x: w.bbox.x0 / naturalWidth,
        y: w.bbox.y0 / naturalHeight,
        w: (w.bbox.x1 - w.bbox.x0) / naturalWidth,
        h: (w.bbox.y1 - w.bbox.y0) / naturalHeight,
        confidence: w.confidence,
      }));
  } catch {
    // Engine unavailable (offline / blocked). Signal graceful fallback.
    return null;
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function collectWords(data: any): TessWord[] {
  if (Array.isArray(data?.words) && data.words.length) {
    return data.words as TessWord[];
  }
  const out: TessWord[] = [];
  const blocks = data?.blocks ?? [];
  for (const block of blocks) {
    for (const para of block?.paragraphs ?? []) {
      for (const line of para?.lines ?? []) {
        for (const word of line?.words ?? []) {
          if (word?.bbox && typeof word.text === "string") {
            out.push(word as TessWord);
          }
        }
      }
    }
  }
  return out;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Assign OCR words to a bounding box by center-point containment. */
export function wordsInBox(
  words: OcrWord[],
  box: { x: number; y: number; w: number; h: number },
): string {
  const inside = words
    .filter((word) => {
      const cx = word.x + word.w / 2;
      const cy = word.y + word.h / 2;
      return (
        cx >= box.x - 0.01 &&
        cx <= box.x + box.w + 0.01 &&
        cy >= box.y - 0.01 &&
        cy <= box.y + box.h + 0.01
      );
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
  return inside.map((w) => w.text).join(" ").replace(/\s+/g, " ").trim();
}
