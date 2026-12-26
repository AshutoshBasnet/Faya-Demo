import type { Publication } from "@/types/schema";
import { PUBLICATION_CATEGORY_META, formatDate, formatFileSize } from "./format";

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, " ");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length <= maxChars) {
      current = (current + " " + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Generates a valid, safe, self-contained demo PDF Blob so publication downloads
 * always succeed locally with zero broken 404 links.
 */
export function buildDemoPublicationPdf(pub: Publication): Blob {
  const categoryLabel = PUBLICATION_CATEGORY_META[pub.category].label;
  const contentLines: Array<{ text: string; size: number; y: number; bold?: boolean }> = [
    { text: "FAYA NEPAL - FORUM FOR AWARENESS AND YOUTH ACTIVITY", size: 11, y: 745, bold: true },
    { text: "Dhangadhi Sub-Metropolitan City-5, Kailali, Sudurpashchim Province, Nepal", size: 9, y: 728 },
    { text: "--------------------------------------------------------------------------------", size: 9, y: 710 },
    { text: `${categoryLabel.toUpperCase()}  |  FISCAL YEAR ${pub.fiscalYear}`, size: 10, y: 688, bold: true },
  ];

  let y = 656;
  for (const line of wrapText(pub.title, 54)) {
    contentLines.push({ text: line, size: 16, y, bold: true });
    y -= 22;
  }

  y -= 10;
  contentLines.push({
    text: `Published: ${formatDate(pub.publishedAt)}   |   Size: ${formatFileSize(pub.fileSizeBytes)}   |   Downloads: ${pub.downloadCount}`,
    size: 9,
    y,
  });

  y -= 28;
  contentLines.push({ text: "Document Summary", size: 12, y, bold: true });
  y -= 20;

  for (const line of wrapText(pub.description, 82)) {
    contentLines.push({ text: line, size: 10, y });
    y -= 15;
  }

  y -= 20;
  contentLines.push({ text: "Demo Transparency Notice", size: 11, y, bold: true });
  y -= 18;
  const note =
    "This PDF is a lightweight preview generated client-side for the FAYA Nepal interactive frontend demo. When connected to the live backend (NEXT_PUBLIC_USE_LIVE_API=true), downloads stream directly from GET /api/v1/publications/:id/download with atomic counter persistence.";
  for (const line of wrapText(note, 82)) {
    contentLines.push({ text: line, size: 9.5, y });
    y -= 14;
  }

  y -= 24;
  contentLines.push({ text: "Contact: info@fayanepal.org  |  +977-091-523162  |  fayanepal.org", size: 9, y });

  const streamCommands = contentLines
    .map(
      (item) =>
        `BT /${item.bold ? "F2" : "F1"} ${item.size} Tf 54 ${item.y} Td (${escapePdfText(item.text)}) Tj ET`
    )
    .join("\n");

  const objects: string[] = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >> endobj",
    `4 0 obj << /Length ${streamCommands.length} >> stream\n${streamCommands}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    "6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj + "\n";
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function triggerDemoPdfDownload(pub: Publication): void {
  const blob = buildDemoPublicationPdf(pub);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${pub.slug}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
