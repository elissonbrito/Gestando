import { jsPDF } from 'jspdf';
import type { PdfBlock, PdfDocument } from '@/application/pdfDocument';

/** Fontes TTF em base64. */
export interface PdfFonts {
  display: string;
  regular: string;
  bold: string;
}

// Paleta clara do app (src/ui/styles.css), em RGB.
const INK = [61, 46, 42] as const;
const INK_SOFT = [122, 102, 96] as const;
const LINE = [241, 223, 214] as const;
const PRIMARY = [224, 112, 92] as const;
const PRIMARY_SOFT = [255, 241, 234] as const;
const SAGE = [111, 158, 132] as const;

const PAGE = { width: 210, height: 297, margin: 16, bottom: 275 };
const WIDTH = PAGE.width - PAGE.margin * 2;
const LINE_HEIGHT = 5.2;
type Font = 'display' | 'regular' | 'bold';

/** As fontes do PDF não têm emojis: sem isto, sairiam como quadradinhos. */
const clean = (text: string) =>
  text
    .replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]/gu, '')
    .replace(/[^\S\n]+/g, ' ')
    .trim();

export function renderPdf(content: PdfDocument, fonts: PdfFonts): Blob {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (const name of ['display', 'regular', 'bold'] as const) {
    pdf.addFileToVFS(`${name}.ttf`, fonts[name]);
    pdf.addFont(`${name}.ttf`, name, 'normal');
  }
  pdf.setProperties({ title: content.title, author: 'Gestando', creator: 'Gestando, desenvolvido por Elitech' });
  pdf.setLanguage('pt-BR');

  let y = PAGE.margin;

  const style = (font: Font, size: number, color: readonly [number, number, number]) => {
    pdf.setFont(font, 'normal');
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
  };
  const newPage = () => {
    pdf.addPage();
    y = PAGE.margin + 4;
  };
  const ensure = (height: number) => {
    if (y + height > PAGE.bottom) newPage();
    return y;
  };
  const wrap = (text: string, width: number) => pdf.splitTextToSize(clean(text), width) as string[];

  /** Escreve o texto com quebra de linha e de página; `before` desenha o marcador da primeira linha. */
  const paragraph = (text: string, indent = 0, before?: () => void) => {
    const lines = wrap(text, WIDTH - indent);
    // Itens curtos ficam inteiros na mesma página; textos longos continuam na seguinte.
    ensure(Math.min(lines.length, 4) * LINE_HEIGHT);
    before?.();
    for (const line of lines) {
      ensure(LINE_HEIGHT);
      pdf.text(line, PAGE.margin + indent, y + 3.8);
      y += LINE_HEIGHT;
    }
  };

  const header = () => {
    const x = PAGE.margin;
    const k = 13 / 512;
    pdf.setFillColor(255, 233, 223).roundedRect(x, y, 13, 13, 3, 3, 'F');
    pdf.setFillColor(244, 181, 164).circle(x + 256 * k, y + 268 * k, 150 * k, 'F');
    pdf.setFillColor(233, 128, 110).lines(
      [
        [-56, -38, -92, -70, -92, -112],
        [0, -28, 22, -48, 48, -48],
        [18, 0, 34, 10, 44, 26],
        [10, -16, 26, -26, 44, -26],
        [26, 0, 48, 20, 48, 48],
        [0, 42, -36, 74, -92, 112],
      ],
      x + 256 * k, y + 352 * k, [k, k], 'F', true,
    );
    pdf.setFillColor(143, 184, 160).circle(x + 356 * k, y + 150 * k, 22 * k, 'F');
    style('display', 20, PRIMARY);
    pdf.text('Gestando', x + 17, y + 6.8);
    style('regular', 9, INK_SOFT);
    pdf.text('Cuidando de vocês, semana a semana', x + 17, y + 11.8);
    pdf.text(`Gerado em ${content.generatedOn}`, PAGE.width - PAGE.margin, y + 11.8, { align: 'right' });
    y += 17;
    pdf.setDrawColor(...PRIMARY).setLineWidth(0.8).line(x, y, PAGE.width - PAGE.margin, y);
    y += 7;
  };

  const table = (head: string[], rows: string[][]) => {
    const column = WIDTH / head.length;
    const row = (cells: string[], font: Font, color: typeof INK | typeof INK_SOFT) => {
      style(font, 10, color);
      cells.forEach((cell, i) => pdf.text(clean(cell), PAGE.margin + 2 + i * column, y + 4.2));
      y += 6.4;
      pdf.setDrawColor(...LINE).setLineWidth(0.25).line(PAGE.margin, y, PAGE.width - PAGE.margin, y);
    };
    ensure(13);
    row(head, 'bold', INK_SOFT);
    for (const cells of rows) {
      if (y + 6.4 > PAGE.bottom) {
        newPage();
        row(head, 'bold', INK_SOFT);
      }
      row(cells, 'regular', INK);
    }
    y += 2;
  };

  const block = (b: PdfBlock) => {
    switch (b.type) {
      case 'text':
        style('regular', b.muted ? 9.5 : 10.5, b.muted ? INK_SOFT : INK);
        for (const line of b.text.split('\n')) paragraph(line);
        break;
      case 'subtitle':
        y += 1.5;
        ensure(LINE_HEIGHT * 2);
        style('bold', 10.5, INK);
        paragraph(b.text);
        break;
      case 'bullets':
        style('regular', 10.5, INK);
        for (const item of b.items) {
          paragraph(item, 6, () => pdf.setFillColor(...PRIMARY).circle(PAGE.margin + 3, y + 2.6, 0.7, 'F'));
          y += 0.6;
        }
        break;
      case 'checks':
        style('regular', 10.5, INK);
        for (const item of b.items) {
          paragraph(item.label, 8, () => {
            const x = PAGE.margin + 1.5;
            const border = item.checked ? SAGE : INK_SOFT;
            pdf.setDrawColor(border[0], border[1], border[2]).setLineWidth(0.35);
            if (!item.checked) {
              pdf.roundedRect(x, y + 0.6, 3.8, 3.8, 0.8, 0.8, 'S');
              return;
            }
            pdf.setFillColor(...SAGE).roundedRect(x, y + 0.6, 3.8, 3.8, 0.8, 0.8, 'FD');
            pdf.setDrawColor(255, 255, 255).setLineWidth(0.6).lines([[0.9, 1], [1.5, -2]], x + 0.7, y + 2.6);
          });
          y += 1.8;
        }
        break;
      case 'table':
        table(b.head, b.rows);
    }
  };

  header();
  style('display', 17, INK);
  for (const line of wrap(content.title, WIDTH)) {
    pdf.text(line, PAGE.margin, y + 5);
    y += 8;
  }
  y += 1;
  content.intro.forEach(block);

  for (const section of content.sections) {
    y += 4;
    ensure(24); // o título nunca fica sozinho no pé da página
    pdf.setFillColor(...PRIMARY_SOFT).roundedRect(PAGE.margin, y, WIDTH, 8.5, 2.5, 2.5, 'F');
    style('display', 12.5, PRIMARY);
    pdf.text(clean(section.title), PAGE.margin + 3, y + 5.9);
    y += 11;
    section.blocks.forEach(block);
  }

  y += 5;
  style('regular', 8.5, INK_SOFT);
  paragraph('Este documento reúne anotações da família e não substitui a avaliação da equipe de saúde.');

  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(...LINE).setLineWidth(0.25).line(PAGE.margin, 281, PAGE.width - PAGE.margin, 281);
    style('regular', 8.5, INK_SOFT);
    const credit = 'Gestando · Desenvolvido por ';
    pdf.text(credit, PAGE.margin, 286);
    const creditWidth = pdf.getTextWidth(credit);
    pdf.text(`Página ${page} de ${pages}`, PAGE.width - PAGE.margin, 286, { align: 'right' });
    style('bold', 8.5, PRIMARY);
    pdf.text('Elitech', PAGE.margin + creditWidth, 286);
  }
  return pdf.output('blob');
}
