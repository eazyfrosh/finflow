import type {
  EditorElement,
  ElementType,
  EditorDoc,
} from "./types";
import { newId } from "./types";

export function createElement(
  type: ElementType,
  doc: EditorDoc,
): EditorElement {
  const cx = doc.width / 2;
  const cy = doc.height / 2;
  const base = {
    id: newId(),
    rotation: 0,
    opacity: 1,
    locked: false,
    visible: true,
    zIndex: doc.elements.length + 1,
  };

  switch (type) {
    case "text":
      return {
        ...base,
        type: "text",
        name: "Text",
        x: cx - 120,
        y: cy - 20,
        w: 240,
        h: 44,
        content: "Editable text",
        fontFamily: "var(--font-sans)",
        fontSize: 24,
        fontWeight: 500,
        fontStyle: "normal",
        color: "#0f172a",
        align: "left",
        lineHeight: 1.3,
        letterSpacing: 0,
        backgroundColor: null,
        padding: 4,
        borderRadius: 0,
        verticalAlign: "middle",
        wrap: true,
        autoFit: false,
        textTransform: "none",
        underline: false,
        strikethrough: false,
        shadow: null,
      };
    case "shape":
      return {
        ...base,
        type: "shape",
        name: "Rectangle",
        x: cx - 100,
        y: cy - 60,
        w: 200,
        h: 120,
        fill: "#6366f1",
        gradient: null,
        borderColor: "#4f46e5",
        borderWidth: 0,
        borderRadius: 16,
        shadow: false,
      };
    case "divider":
      return {
        ...base,
        type: "divider",
        name: "Divider",
        x: cx - 150,
        y: cy,
        w: 300,
        h: 12,
        color: "#cbd5e1",
        thickness: 2,
      };
    case "qr":
      return {
        ...base,
        type: "qr",
        name: "QR code",
        x: cx - 60,
        y: cy - 60,
        w: 120,
        h: 120,
        value: "https://finflow.studio/verify",
        fg: "#0f172a",
        bg: "#ffffff",
      };
    case "table":
      return {
        ...base,
        type: "table",
        name: "Table",
        x: cx - 160,
        y: cy - 60,
        w: 320,
        h: 120,
        rows: 3,
        cols: 3,
        cells: [
          ["Item", "Qty", "Amount"],
          ["Service A", "1", "$120.00"],
          ["Service B", "2", "$240.00"],
        ],
        headerRow: true,
        borderColor: "#94a3b8",
        textColor: "#0f172a",
        fontSize: 13,
        fontFamily: "var(--font-sans)",
      };
    case "image":
    default:
      return {
        ...base,
        type: "image",
        name: "Image",
        x: cx - 80,
        y: cy - 80,
        w: 160,
        h: 160,
        src:
          "data:image/svg+xml;utf8," +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><rect width="160" height="160" fill="#e2e8f0"/><text x="50%" y="50%" font-family="sans-serif" font-size="14" fill="#94a3b8" text-anchor="middle" dominant-baseline="middle">Image</text></svg>',
          ),
        objectFit: "cover",
        borderRadius: 8,
      };
  }
}
