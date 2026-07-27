export type ElementType =
  | "text"
  | "image"
  | "shape"
  | "divider"
  | "qr"
  | "table";

export type TextAlign = "left" | "center" | "right" | "justify";
export type VerticalAlign = "top" | "middle" | "bottom";
export type TextTransform = "none" | "uppercase" | "lowercase" | "capitalize";

export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  /** Position and size in canvas pixel units (relative to doc width/height). */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  locked: boolean;
  visible: boolean;
  zIndex: number;
}

export interface TextElement extends BaseElement {
  type: "text";
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle: "normal" | "italic";
  color: string;
  align: TextAlign;
  lineHeight: number;
  letterSpacing: number;
  backgroundColor: string | null;
  padding: number;
  borderRadius: number;
  /** Vertical placement of the text block inside its box. */
  verticalAlign?: VerticalAlign;
  /** Wrap long lines to the box width (default) or keep on one line. */
  wrap?: boolean;
  /** Shrink the rendered font size so text fits the box without clipping. */
  autoFit?: boolean;
  textTransform?: TextTransform;
  underline?: boolean;
  strikethrough?: boolean;
  /** Optional soft shadow behind the glyphs. */
  shadow?: { x: number; y: number; blur: number; color: string } | null;
  /** Marks fields the import pipeline identified as editable inputs. */
  isField?: boolean;
  fieldLabel?: string;
  /** Recognized text from OCR, offered when the user edits the field. */
  recognizedText?: string;
  /** Local paper color used to mask the original text when editing. */
  maskColor?: string;
}

export interface ImageElement extends BaseElement {
  type: "image";
  src: string;
  objectFit: "cover" | "contain";
  borderRadius: number;
  /** True when this is a detected logo slot the user can replace. */
  isLogo?: boolean;
}

export interface ShapeElement extends BaseElement {
  type: "shape";
  fill: string;
  gradient: { from: string; to: string; angle: number } | null;
  borderColor: string;
  borderWidth: number;
  borderRadius: number;
  shadow: boolean;
}

export interface DividerElement extends BaseElement {
  type: "divider";
  color: string;
  thickness: number;
}

export interface QrElement extends BaseElement {
  type: "qr";
  value: string;
  fg: string;
  bg: string;
  /** True when detected as a placeholder that should be replaced. */
  isPlaceholder?: boolean;
}

export interface TableElement extends BaseElement {
  type: "table";
  rows: number;
  cols: number;
  cells: string[][];
  headerRow: boolean;
  borderColor: string;
  textColor: string;
  fontSize: number;
  fontFamily: string;
}

export type EditorElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | DividerElement
  | QrElement
  | TableElement;

export interface EditorBackground {
  color: string;
  gradient: { from: string; to: string; angle: number } | null;
  /** Optional faint reference image of the uploaded document. */
  referenceImage: string | null;
  referenceOpacity: number;
}

export interface EditorDoc {
  width: number;
  height: number;
  background: EditorBackground;
  elements: EditorElement[];
}

export interface EditorTemplate {
  id: string;
  name: string;
  doc: EditorDoc;
  ownerId: string;
  favorite: boolean;
  source: "import" | "blank";
  createdAt: number;
  updatedAt: number;
}

export function newId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}
