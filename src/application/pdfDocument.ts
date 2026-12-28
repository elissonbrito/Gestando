/** Descrição do conteúdo de um PDF, sem nada de layout: quem desenha é a infraestrutura. */
export type PdfBlock =
  | { type: 'text'; text: string; muted?: boolean }
  | { type: 'subtitle'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'checks'; items: { label: string; checked: boolean }[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export interface PdfSection {
  title: string;
  blocks: PdfBlock[];
}

export interface PdfDocument {
  /** Nome do arquivo, sem extensão. */
  fileName: string;
  title: string;
  generatedOn: string;
  intro: PdfBlock[];
  sections: PdfSection[];
}
