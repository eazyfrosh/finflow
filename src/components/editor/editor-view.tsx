"use client";

import * as React from "react";

interface ViewState {
  zoom: number;
  setZoom: (z: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  gridEnabled: boolean;
  setGridEnabled: (v: boolean) => void;
  snapEnabled: boolean;
  setSnapEnabled: (v: boolean) => void;
  gridSize: number;
}

const ViewContext = React.createContext<ViewState | null>(null);

const MIN = 0.2;
const MAX = 3;

export function EditorViewProvider({ children }: { children: React.ReactNode }) {
  const [zoom, setZoomRaw] = React.useState(0.7);
  const [gridEnabled, setGridEnabled] = React.useState(false);
  const [snapEnabled, setSnapEnabled] = React.useState(true);
  const gridSize = 8;

  const setZoom = React.useCallback((z: number) => {
    setZoomRaw(Math.min(MAX, Math.max(MIN, Math.round(z * 100) / 100)));
  }, []);
  const zoomIn = React.useCallback(
    () => setZoomRaw((z) => Math.min(MAX, Math.round((z + 0.1) * 100) / 100)),
    [],
  );
  const zoomOut = React.useCallback(
    () => setZoomRaw((z) => Math.max(MIN, Math.round((z - 0.1) * 100) / 100)),
    [],
  );
  const resetZoom = React.useCallback(() => setZoomRaw(1), []);

  const value = React.useMemo(
    () => ({
      zoom,
      setZoom,
      zoomIn,
      zoomOut,
      resetZoom,
      gridEnabled,
      setGridEnabled,
      snapEnabled,
      setSnapEnabled,
      gridSize,
    }),
    [zoom, setZoom, zoomIn, zoomOut, resetZoom, gridEnabled, snapEnabled],
  );

  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>;
}

export function useEditorView() {
  const ctx = React.useContext(ViewContext);
  if (!ctx) throw new Error("useEditorView must be used within <EditorViewProvider>");
  return ctx;
}
