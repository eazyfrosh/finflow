import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";

async function renderNode(node: HTMLElement): Promise<string> {
  return toPng(node, {
    cacheBust: true,
    pixelRatio: 2,
    skipFonts: false,
    backgroundColor: undefined,
  });
}

export async function exportAsPng(
  node: HTMLElement,
  filename = "finflow-document",
): Promise<void> {
  const dataUrl = await renderNode(node);
  const link = document.createElement("a");
  link.download = `${filename}.png`;
  link.href = dataUrl;
  link.click();
}

export async function exportAsPdf(
  node: HTMLElement,
  filename = "finflow-document",
): Promise<void> {
  const dataUrl = await renderNode(node);

  const img = new Image();
  img.src = dataUrl;
  await new Promise((resolve) => {
    img.onload = resolve;
  });

  const pdf = new jsPDF({
    orientation: img.width > img.height ? "landscape" : "portrait",
    unit: "px",
    format: [img.width, img.height],
  });

  pdf.addImage(dataUrl, "PNG", 0, 0, img.width, img.height);
  pdf.save(`${filename}.pdf`);
}

export async function nodeToDataUrl(node: HTMLElement): Promise<string> {
  return renderNode(node);
}
