"use client";

import * as React from "react";
import { QRCodeSVG } from "qrcode.react";
import type {
  EditorElement,
  TextElement,
  ImageElement,
  ShapeElement,
  DividerElement,
  QrElement,
  TableElement,
} from "@/lib/editor/types";

export function ElementView({
  element,
  editing,
  editRef,
  onTextInput,
}: {
  element: EditorElement;
  editing?: boolean;
  editRef?: React.RefObject<HTMLDivElement | null>;
  onTextInput?: (value: string) => void;
}) {
  switch (element.type) {
    case "text":
      return (
        <TextView
          el={element}
          editing={editing}
          editRef={editRef}
          onInput={onTextInput}
        />
      );
    case "image":
      return <ImageView el={element} />;
    case "shape":
      return <ShapeView el={element} />;
    case "divider":
      return <DividerView el={element} />;
    case "qr":
      return <QrView el={element} />;
    case "table":
      return <TableView el={element} />;
    default:
      return null;
  }
}

/**
 * Approximate the largest font size (up to the element's own size) at which
 * the content still fits the box. Uses a metric-free estimate so it is safe to
 * call during render — exact layout is still done by the browser.
 */
function autoFitSize(el: TextElement): number {
  const availW = Math.max(1, el.w - el.padding * 2);
  const availH = Math.max(1, el.h - el.padding * 2);
  const paragraphs = (el.content || " ").split("\n");

  for (let size = el.fontSize; size > 6; size -= 1) {
    const avgChar = size * 0.55 + el.letterSpacing;
    const perLine = Math.max(1, Math.floor(availW / Math.max(1, avgChar)));
    const lines = paragraphs.reduce(
      (sum, p) => sum + Math.max(1, Math.ceil(p.length / perLine)),
      0,
    );
    if (lines * size * el.lineHeight <= availH) return size;
  }
  return 6;
}

function TextView({
  el,
  editing,
  editRef,
  onInput,
}: {
  el: TextElement;
  editing?: boolean;
  editRef?: React.RefObject<HTMLDivElement | null>;
  onInput?: (value: string) => void;
}) {
  const wrap = el.wrap !== false;
  const vAlign = el.verticalAlign ?? "middle";
  const fontSize = el.autoFit ? autoFitSize(el) : el.fontSize;

  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent:
      vAlign === "top"
        ? "flex-start"
        : vAlign === "bottom"
          ? "flex-end"
          : "center",
    // Stretch so multi-line blocks fill the box and `textAlign` controls
    // horizontal placement consistently across every line.
    alignItems: "stretch",
    textAlign: el.align,
    fontFamily: el.fontFamily,
    fontSize,
    fontWeight: el.fontWeight,
    fontStyle: el.fontStyle,
    color: el.color,
    lineHeight: el.lineHeight,
    letterSpacing: el.letterSpacing,
    textTransform: el.textTransform ?? "none",
    textDecoration:
      [el.underline ? "underline" : "", el.strikethrough ? "line-through" : ""]
        .filter(Boolean)
        .join(" ") || "none",
    textShadow: el.shadow
      ? `${el.shadow.x}px ${el.shadow.y}px ${el.shadow.blur}px ${el.shadow.color}`
      : undefined,
    background: el.backgroundColor ?? "transparent",
    padding: el.padding,
    borderRadius: el.borderRadius,
    overflow: "hidden",
    // Keep words intact and only break one if it alone cannot fit the line.
    // `word-break: break-word` splits mid-word at arbitrary characters, which
    // scatters ordinary text across lines whenever the box is slightly narrow.
    wordBreak: "normal",
    overflowWrap: wrap ? "break-word" : "normal",
    whiteSpace: wrap ? "pre-wrap" : "pre",
    cursor: editing ? "text" : "inherit",
  };

  if (editing) {
    return (
      // Distinct key from the display node: typing mutates this DOM directly,
      // so React must remount rather than reuse it when the edit ends —
      // otherwise a cancelled edit's text would linger on screen.
      <div
        key="editing"
        ref={editRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onInput?.((e.target as HTMLDivElement).innerText)}
        style={{
          ...style,
          outline: "none",
          // Stay inside the box so typing never spills over neighbouring
          // elements — the box itself grows as you type instead.
          overflow: "hidden",
          whiteSpace: wrap ? "pre-wrap" : "pre",
        }}
      >
        {el.content}
      </div>
    );
  }

  return (
    <div key="display" style={style}>
      {el.content || " "}
    </div>
  );
}

function ImageView({ el }: { el: ImageElement }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={el.src}
      alt={el.name}
      draggable={false}
      style={{
        width: "100%",
        height: "100%",
        objectFit: el.objectFit,
        borderRadius: el.borderRadius,
        pointerEvents: "none",
        userSelect: "none",
      }}
    />
  );
}

function ShapeView({ el }: { el: ShapeElement }) {
  const background = el.gradient
    ? `linear-gradient(${el.gradient.angle}deg, ${el.gradient.from}, ${el.gradient.to})`
    : el.fill;
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background,
        border: el.borderWidth
          ? `${el.borderWidth}px solid ${el.borderColor}`
          : "none",
        borderRadius: el.borderRadius,
        boxShadow: el.shadow ? "0 12px 30px -8px rgba(2,6,23,0.35)" : "none",
      }}
    />
  );
}

function DividerView({ el }: { el: DividerElement }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          height: el.thickness,
          background: el.color,
          borderRadius: 999,
        }}
      />
    </div>
  );
}

function QrView({ el }: { el: QrElement }) {
  const size = Math.max(24, Math.min(el.w, el.h));
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: el.bg,
        borderRadius: 8,
        padding: 6,
      }}
    >
      <QRCodeSVG
        value={el.value || "https://finflow.studio"}
        size={size - 12}
        fgColor={el.fg}
        bgColor={el.bg}
        level="M"
      />
    </div>
  );
}

function TableView({ el }: { el: TableElement }) {
  return (
    <table
      style={{
        width: "100%",
        height: "100%",
        borderCollapse: "collapse",
        fontFamily: el.fontFamily,
        fontSize: el.fontSize,
        color: el.textColor,
        tableLayout: "fixed",
      }}
    >
      <tbody>
        {el.cells.map((row, r) => (
          <tr key={r}>
            {row.map((cell, c) => (
              <td
                key={c}
                style={{
                  border: `1px solid ${el.borderColor}`,
                  padding: "4px 8px",
                  fontWeight: el.headerRow && r === 0 ? 700 : 400,
                  background:
                    el.headerRow && r === 0
                      ? `${el.borderColor}22`
                      : "transparent",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                }}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
