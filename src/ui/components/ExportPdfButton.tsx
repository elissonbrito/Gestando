import { useEffect, useState } from 'react';
import type { PdfDocument } from '@/application/pdfDocument';
import { canShareFile, deliverFile, shareFile } from '@/infrastructure/deliverFile';

/** O gerador é pesado: só é baixado nas telas que exportam PDF. */
const loadGenerator = () => import('@/infrastructure/pdf');

export function ExportPdfButton({ content, className = '' }: { content: PdfDocument; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState<{ file: File; url: string }>();

  // Adianta o carregamento: o celular só deixa baixar/compartilhar logo após o toque.
  useEffect(() => {
    loadGenerator().then((g) => g.loadFonts()).catch(() => undefined);
  }, []);
  useEffect(() => () => {
    if (ready) URL.revokeObjectURL(ready.url);
  }, [ready]);

  const generate = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const file = await (await loadGenerator()).createPdf(content);
      const url = URL.createObjectURL(file);
      setReady({ file, url });
      await deliverFile(file, url);
    } catch (error) {
      console.error('Falha ao gerar o PDF', error);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print" style={{ marginBottom: 16 }}>
      <button className={`btn block ${className}`} onClick={() => void generate()} disabled={busy}>
        {busy ? 'Preparando o PDF…' : '📄 Baixar PDF'}
      </button>
      {failed && <p role="alert" className="hint center">Não foi possível gerar o PDF. Confira a conexão e tente de novo.</p>}
      {ready && !busy && !failed && (
        <div role="status" className="center" style={{ marginTop: 8 }}>
          <p className="hint">PDF pronto! Se ele não apareceu, use uma destas opções:</p>
          <div className="row">
            <a className="btn ghost small" href={ready.url} target="_blank" rel="noopener">Abrir PDF</a>
            {canShareFile(ready.file) && (
              <button className="btn ghost small" onClick={() => void shareFile(ready.file).catch(() => setFailed(true))}>Compartilhar</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
