import type { jsPDF } from 'jspdf';

export interface CvWatermarkRenderConfig {
  enabled?: boolean;
  text?: string;
  tone?: 'subtle-gold' | 'subtle-slate' | 'extra-faint';
  position?: 'diagonal-center' | 'triple-diagonal';
}

interface WatermarkPlacementParams {
  pageWidth: number;
  pageHeight: number;
  mainX: number;
  mainWidth: number;
  sansFont: string;
}

function drawCenteredRotatedWatermarkText(
  doc: jsPDF,
  text: string,
  cx: number,
  cy: number,
  angleDeg: number,
  maxHorizontalSpanMm: number,
  preferredFontSize: number
): void {
  let fontSize = preferredFontSize;
  doc.setFontSize(fontSize);

  const rad = (angleDeg * Math.PI) / 180;
  const cosAbs = Math.max(0.25, Math.abs(Math.cos(rad)));
  let textWidth = doc.getTextWidth(text);

  while (textWidth * cosAbs > maxHorizontalSpanMm && fontSize > 7.5) {
    fontSize -= 0.5;
    doc.setFontSize(fontSize);
    textWidth = doc.getTextWidth(text);
  }

  // Center the rotated baseline strictly around (cx, cy) so it never crosses into the left sidebar
  const startX = cx - (textWidth / 2) * Math.cos(rad);
  const startY = cy + (textWidth / 2) * Math.sin(rad);

  doc.text(text, startX, startY, { angle: angleDeg });
}

/**
 * Draws the subtle CV background watermark strictly on Layer 0 (behind all text,
 * headings, bullets, badges, rules, and the opaque dark sidebar).
 */
export function drawCvBackgroundWatermark(
  doc: jsPDF,
  watermarkConfig: CvWatermarkRenderConfig | undefined,
  params: WatermarkPlacementParams
): void {
  const { pageWidth, pageHeight, mainX, mainWidth, sansFont } = params;

  // Base white sheet background ensures clean compositing in every PDF viewer
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  if (watermarkConfig?.enabled === false) {
    return;
  }

  const rawWatermark = (watermarkConfig?.text || 'M R S • CONFIDENTIAL').trim().toUpperCase();
  if (!rawWatermark) {
    return;
  }

  const tone = watermarkConfig?.tone || 'subtle-gold';
  const position = watermarkConfig?.position || 'diagonal-center';

  if (tone === 'subtle-gold') {
    doc.setTextColor(235, 241, 254); // Delicate Cobalt whisper tint
  } else if (tone === 'extra-faint') {
    doc.setTextColor(246, 248, 252); // Extra-Faint Cool Paper tint
  } else {
    doc.setTextColor(236, 240, 246); // Neutral Slate tint
  }

  doc.setFont(sansFont, 'bold');

  const centerX = mainX + mainWidth / 2;
  const maxHorizontalSpan = mainWidth - 14;

  if (position === 'triple-diagonal') {
    drawCenteredRotatedWatermarkText(doc, rawWatermark, centerX, 75, 32, maxHorizontalSpan, 14);
    drawCenteredRotatedWatermarkText(doc, rawWatermark, centerX, 155, 32, maxHorizontalSpan, 14);
    drawCenteredRotatedWatermarkText(doc, rawWatermark, centerX, 235, 32, maxHorizontalSpan, 14);
  } else {
    drawCenteredRotatedWatermarkText(
      doc,
      rawWatermark,
      centerX,
      pageHeight / 2 + 6,
      34,
      maxHorizontalSpan,
      20
    );
  }
}
