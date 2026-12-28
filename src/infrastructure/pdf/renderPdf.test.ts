// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { PdfDocument } from '@/application/pdfDocument';
import { renderPdf } from './renderPdf';

const font = (name: string) => readFileSync(new URL(`./fonts/${name}.ttf`, import.meta.url)).toString('base64');
const fonts = { display: font('Fraunces-SemiBold'), regular: font('Nunito-Regular'), bold: font('Nunito-Bold') };
const doc = (rows: number): PdfDocument => ({
  fileName: 'teste',
  title: 'Resumo 🩺',
  generatedOn: '19/10/2026',
  intro: [{ type: 'text', text: 'Olá, Conceição' }],
  sections: [{ title: 'Medidas', blocks: [{ type: 'table', head: ['Data', 'Peso'], rows: Array.from({ length: rows }, (_, i) => [`${i}`, '65 kg']) }] }],
});
const pagesOf = async (blob: Blob) => (Buffer.from(await blob.arrayBuffer()).toString('latin1').match(/\/Type \/Page\b/g) ?? []).length;

describe('renderPdf', () => {
  it('gera um PDF válido', async () => {
    const blob = renderPdf(doc(3), fonts);
    expect(blob.type).toBe('application/pdf');
    expect(await blob.slice(0, 5).text()).toBe('%PDF-');
    expect(await pagesOf(blob)).toBe(1);
  });

  it('continua em novas páginas quando o conteúdo é longo', async () => {
    expect(await pagesOf(renderPdf(doc(100), fonts))).toBe(3);
  });
});
