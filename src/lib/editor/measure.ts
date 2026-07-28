import type { TextElement } from "./types";

export interface FontSpec {
  fontFamily: string;
  fontSize: number;
  fontWeight?: number;
  fontStyle?: string;
  letterSpacing?: number;
}

/**
 * Measure the rendered pixel width of a single line for an arbitrary font
 * spec. Uses a detached, hidden span so CSS variables (e.g. the app fonts)
 * resolve. Client-side only; returns 0 when there is no DOM.
 */
export function measureLineWidth(text: string, font: FontSpec): number {
  if (typeof document === "undefined") return 0;
  const span = document.createElement("span");
  span.style.position = "absolute";
  span.style.left = "-9999px";
  span.style.top = "-9999px";
  span.style.visibility = "hidden";
  span.style.whiteSpace = "pre";
  span.style.fontFamily = font.fontFamily;
  span.style.fontSize = `${font.fontSize}px`;
  span.style.fontWeight = String(font.fontWeight ?? 400);
  span.style.fontStyle = font.fontStyle ?? "normal";
  span.style.letterSpacing = `${font.letterSpacing ?? 0}px`;
  span.textContent = text.length ? text : " ";
  document.body.appendChild(span);
  const w = span.getBoundingClientRect().width;
  document.body.removeChild(span);
  return w;
}

/**
 * Measure the rendered pixel width of a single line using the element's exact
 * font styling.
 */
export function measureTextWidth(text: string, el: TextElement): number {
  if (typeof document === "undefined") return el.w;
  return measureLineWidth(text, el);
}

/**
 * Measure the rendered height of text wrapped to the element's current width,
 * using its exact typography. Client-side only.
 */
export function measureWrappedHeight(text: string, el: TextElement): number {
  if (typeof document === "undefined") return el.h;
  const box = document.createElement("div");
  box.style.position = "absolute";
  box.style.left = "-9999px";
  box.style.top = "-9999px";
  box.style.visibility = "hidden";
  box.style.width = `${Math.max(1, el.w - el.padding * 2)}px`;
  box.style.whiteSpace = "pre-wrap";
  box.style.wordBreak = "break-word";
  box.style.fontFamily = el.fontFamily;
  box.style.fontSize = `${el.fontSize}px`;
  box.style.fontWeight = String(el.fontWeight);
  box.style.fontStyle = el.fontStyle;
  box.style.lineHeight = String(el.lineHeight);
  box.style.letterSpacing = `${el.letterSpacing}px`;
  box.textContent = text.length ? text : " ";
  document.body.appendChild(box);
  const h = box.getBoundingClientRect().height;
  document.body.removeChild(box);
  return h;
}

/**
 * Height-only growth for wrapping text boxes: the author's chosen width is
 * preserved and the box grows downward so nothing clips.
 */
export function fitHeightPatch(
  el: TextElement,
  value: string,
): Pick<TextElement, "h"> {
  const need = Math.ceil(measureWrappedHeight(value, el) + el.padding * 2 + 2);
  return { h: Math.max(el.h, need) };
}

/**
 * Compute a size/position patch so a text field grows to fit its content
 * instead of clipping. The field only ever grows (never shrinks), and the
 * growth is anchored by the field's alignment so right/center-aligned values
 * (like amounts) keep their edge.
 */
export function fitTextPatch(
  el: TextElement,
  value: string,
): Pick<TextElement, "w" | "h" | "x"> {
  const lines = value.split("\n");
  const contentW = Math.max(1, ...lines.map((l) => measureTextWidth(l, el)));
  const needW = Math.ceil(contentW + el.padding * 2 + 6);
  const lineH = el.fontSize * el.lineHeight;
  const needH = Math.ceil(lines.length * lineH + el.padding * 2 + 2);

  const w = Math.max(el.w, needW);
  const h = Math.max(el.h, needH);
  let x = el.x;
  if (el.align === "right") x = el.x + el.w - w;
  else if (el.align === "center") x = el.x + (el.w - w) / 2;
  return { w, h, x };
}
