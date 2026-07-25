import type {
  EditorDoc,
  EditorElement,
  TextElement,
  ImageElement,
  QrElement,
  DividerElement,
} from "./types";
import { newId } from "./types";
import { analyzeImage, loadImage, type AnalysisBox } from "./vision";
import { runOcr, wordsInBox, type OcrWord } from "./ocr";

export interface ImportProgress {
  stage: "analyzing" | "ocr" | "building" | "done";
  message: string;
  progress: number;
}

function targetSize(aspect: number): { width: number; height: number } {
  if (aspect >= 1) {
    const width = 900;
    return { width, height: Math.round(width / aspect) };
  }
  const height = 1040;
  return { width: Math.round(height * aspect), height };
}

function guessAlign(box: AnalysisBox): "left" | "center" | "right" {
  const center = box.x + box.w / 2;
  if (box.w < 0.5 && center > 0.6) return "right";
  if (box.w < 0.6 && center > 0.4 && center < 0.6) return "center";
  return "left";
}

function guessFont(heightPx: number): { family: string; weight: number } {
  if (heightPx > 40) return { family: "var(--font-display)", weight: 800 };
  if (heightPx > 26) return { family: "var(--font-display)", weight: 700 };
  return { family: "var(--font-sans)", weight: 400 };
}

/** Pick the closest available font family from the detected class. */
function familyForClass(
  cls: "mono" | "serif" | "sans",
  heightPx: number,
): { family: string; weight: number } {
  const weight = heightPx > 28 ? 700 : 400;
  if (cls === "mono") return { family: "var(--font-mono)", weight };
  if (cls === "serif") return { family: "Georgia, serif", weight };
  return guessFont(heightPx);
}

function cropRegion(
  img: HTMLImageElement,
  box: AnalysisBox,
  pad = 0.04,
): string {
  const px = Math.max(0, (box.x - box.w * pad) * img.width);
  const py = Math.max(0, (box.y - box.h * pad) * img.height);
  const pw = Math.min(img.width - px, box.w * (1 + pad * 2) * img.width);
  const ph = Math.min(img.height - py, box.h * (1 + pad * 2) * img.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(pw));
  canvas.height = Math.max(1, Math.round(ph));
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, px, py, pw, ph, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

export async function buildTemplateFromImage(
  src: string,
  onProgress?: (p: ImportProgress) => void,
): Promise<EditorDoc> {
  onProgress?.({
    stage: "analyzing",
    message: "Detecting layout, colors and regions…",
    progress: 0.1,
  });

  const [vision, img] = await Promise.all([analyzeImage(src), loadImage(src)]);
  const { width, height } = targetSize(vision.aspect);

  onProgress?.({
    stage: "ocr",
    message: "Reading text with OCR…",
    progress: 0.35,
  });

  let words: OcrWord[] | null = null;
  try {
    // Cap OCR so a stalled engine (e.g. blocked asset download) can never
    // hang the import — we fall back to editable placeholder fields.
    const timeout = new Promise<null>((resolve) =>
      setTimeout(() => resolve(null), 30000),
    );
    words = await Promise.race([
      runOcr(src, vision.width, vision.height, (status, p) => {
        if (status.includes("recogniz")) {
          onProgress?.({
            stage: "ocr",
            message: "Recognizing text…",
            progress: 0.35 + p * 0.45,
          });
        }
      }),
      timeout,
    ]);
  } catch {
    words = null;
  }

  onProgress?.({
    stage: "building",
    message: "Reconstructing editable elements…",
    progress: 0.85,
  });

  const elements: EditorElement[] = [];
  let z = 1;

  // Text / field elements.
  vision.textBoxes.forEach((box, idx) => {
    const wpx = box.w * width;
    const hpx = box.h * height;

    // Reclassify very wide, very thin blocks as dividers.
    if (hpx < 10 && wpx / hpx > 14) {
      const divider: DividerElement = {
        id: newId(),
        type: "divider",
        name: `Divider ${idx + 1}`,
        x: box.x * width,
        y: box.y * height,
        w: wpx,
        h: Math.max(2, hpx),
        rotation: 0,
        opacity: 1,
        locked: false,
        // The original divider is already visible in the backdrop; keep this
        // replaceable element hidden so the imported look stays exact.
        visible: false,
        zIndex: z++,
        color: box.color,
        thickness: Math.max(1, Math.round(hpx)),
      };
      elements.push(divider);
      return;
    }

    const ocrText = words ? wordsInBox(words, box) : "";
    const { family, weight } = familyForClass(box.fontClass, hpx);
    const fontSize = Math.max(10, Math.round(hpx * 0.78));

    // Accuracy-first overlay: the uploaded image is the base layer, so the
    // original text — with its exact font, size and position — stays visible.
    // Each field is a TRANSPARENT, EMPTY editable region on top. Nothing is
    // re-rendered until the user actually edits it, at which point the field
    // masks the original (with the sampled paper color) and shows the text in
    // the closest matching font. This is what prevents the imported view from
    // changing fonts or shifting the layout.
    const text: TextElement = {
      id: newId(),
      type: "text",
      name: ocrText ? ocrText.slice(0, 22) : `Field ${idx + 1}`,
      x: box.x * width,
      y: box.y * height,
      w: Math.max(40, wpx),
      h: Math.max(fontSize * 1.3, hpx),
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: true,
      zIndex: z++,
      content: "",
      fontFamily: family,
      fontSize,
      fontWeight: weight,
      fontStyle: "normal",
      color: box.color,
      align: guessAlign(box),
      lineHeight: 1.2,
      letterSpacing: 0,
      backgroundColor: null,
      padding: 2,
      borderRadius: 0,
      isField: true,
      fieldLabel: ocrText || `Field ${idx + 1}`,
      recognizedText: ocrText,
      maskColor: box.paperColor,
    };
    elements.push(text);
  });

  // Logo slots — crop the actual pixels so the position + look are preserved.
  vision.logoBoxes.forEach((box, idx) => {
    let croppedSrc = src;
    try {
      croppedSrc = cropRegion(img, box);
    } catch {
      /* keep full src fallback */
    }
    const logo: ImageElement = {
      id: newId(),
      type: "image",
      name: `Logo ${idx + 1} (replace)`,
      x: box.x * width,
      y: box.y * height,
      w: box.w * width,
      h: box.h * height,
      rotation: 0,
      opacity: 1,
      locked: false,
      // The original logo is already visible in the backdrop; keep this
      // replaceable crop hidden so the imported look stays pixel-exact.
      visible: false,
      zIndex: z++,
      src: croppedSrc,
      objectFit: "contain",
      borderRadius: 0,
      isLogo: true,
    };
    elements.push(logo);
  });

  // QR / barcode placeholders. In overlay mode the original QR is already
  // visible in the backdrop, so we add a replaceable QR element only when it
  // is detected — positioned exactly over the original and hidden by default
  // so the accurate look is preserved until the user opts to replace it.
  vision.qrBoxes.forEach((box, idx) => {
    const qr: QrElement = {
      id: newId(),
      type: "qr",
      name: `QR ${idx + 1} (replace)`,
      x: box.x * width,
      y: box.y * height,
      w: box.w * width,
      h: box.h * height,
      rotation: 0,
      opacity: 1,
      locked: false,
      visible: false,
      zIndex: z++,
      value: "https://finflow.studio/verify",
      fg: "#0f172a",
      bg: "#ffffff",
      isPlaceholder: true,
    };
    elements.push(qr);
  });

  const doc: EditorDoc = {
    width,
    height,
    background: {
      color: vision.background,
      gradient: vision.gradient,
      // Overlay mode: keep the uploaded image as the accurate base layer.
      referenceImage: src,
      referenceOpacity: 1,
    },
    elements,
  };

  onProgress?.({ stage: "done", message: "Template ready", progress: 1 });
  return doc;
}

export function createBlankDoc(): EditorDoc {
  return {
    width: 800,
    height: 1000,
    background: {
      color: "#ffffff",
      gradient: null,
      referenceImage: null,
      referenceOpacity: 0,
    },
    elements: [],
  };
}
