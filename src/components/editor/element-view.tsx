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
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems:
      el.align === "center"
        ? "center"
        : el.align === "right"
          ? "flex-end"
          : "flex-start",
    textAlign: el.align,
    fontFamily: el.fontFamily,
    fontSize: el.fontSize,
    fontWeight: el.fontWeight,
    fontStyle: el.fontStyle,
    color: el.color,
    lineHeight: el.lineHeight,
    letterSpacing: el.letterSpacing,
    background: el.backgroundColor ?? "transparent",
    padding: el.padding,
    borderRadius: el.borderRadius,
    overflow: "hidden",
    wordBreak: "break-word",
    whiteSpace: "pre-wrap",
    cursor: editing ? "text" : "inherit",
  };

  if (editing) {
    return (
      <div
        ref={editRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onInput?.((e.target as HTMLDivElement).innerText)}
        style={{ ...style, outline: "none", overflow: "visible", whiteSpace: "pre" }}
      >
        {el.content}
      </div>
    );
  }

  return <div style={style}>{el.content || " "}</div>;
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
