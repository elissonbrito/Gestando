import type { PdfDocument } from '@/application/pdfDocument';
import display from './fonts/Fraunces-SemiBold.ttf?url';
import bold from './fonts/Nunito-Bold.ttf?url';
import regular from './fonts/Nunito-Regular.ttf?url';
import { renderPdf, type PdfFonts } from './renderPdf';

async function toBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Fonte indisponível: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

let fonts: Promise<PdfFonts> | undefined;

export function loadFonts(): Promise<PdfFonts> {
  fonts ??= Promise.all([display, regular, bold].map(toBase64)).then(
    ([d, r, b]) => ({ display: d!, regular: r!, bold: b! }),
    (error) => {
      fonts = undefined; // permite tentar de novo quando a conexão voltar
      throw error;
    },
  );
  return fonts;
}

export async function createPdf(content: PdfDocument): Promise<File> {
  const blob = renderPdf(content, await loadFonts());
  return new File([blob], `${content.fileName}.pdf`, { type: 'application/pdf' });
}
