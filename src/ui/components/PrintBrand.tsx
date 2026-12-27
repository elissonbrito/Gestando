import { useEffect } from 'react';
import { formatDateBr } from '@/domain/shared/localDate';
import { useGestando } from '../app/context';

export const DEVELOPER = 'Elitech';

/** Ícone embutido (e não <img>): precisa estar pronto no instante da impressão, mesmo offline. */
function BrandIcon() {
  return (
    <svg viewBox="0 0 512 512" width="44" height="44" aria-hidden>
      <rect width="512" height="512" rx="116" fill="#FFE9DF" />
      <circle cx="256" cy="268" r="150" fill="#F4B5A4" />
      <path d="M256 352c-56-38-92-70-92-112 0-28 22-48 48-48 18 0 34 10 44 26 10-16 26-26 44-26 26 0 48 20 48 48 0 42-36 74-92 112z" fill="#E9806E" />
      <circle cx="356" cy="150" r="22" fill="#8FB8A0" />
    </svg>
  );
}

/** Cabeçalho da marca: só aparece no PDF/impressão. */
export function PrintHeader() {
  const { clock } = useGestando();
  return (
    <div className="print-only print-header" data-testid="print-header">
      <BrandIcon />
      <div>
        <strong className="print-brand">Gestando</strong>
        <span>Cuidando de vocês, semana a semana</span>
      </div>
      <span className="print-date">Gerado em {formatDateBr(clock.today())}</span>
    </div>
  );
}

/** Assinatura do documento: só aparece no PDF/impressão. */
export function PrintFooter() {
  return (
    <div className="print-only print-footer" data-testid="print-footer">
      <span>Este documento reúne anotações da família e não substitui a avaliação da equipe de saúde.</span>
      <span>
        Gestando · Desenvolvido por <strong>{DEVELOPER}</strong>
      </span>
    </div>
  );
}

/**
 * Botão que gera o PDF pela impressão do navegador. O título da página vira o
 * nome sugerido do arquivo, por isso é trocado enquanto a tela está aberta.
 */
export function ExportPdfButton({ fileName, label, className = '' }: { fileName: string; label: string; className?: string }) {
  useEffect(() => {
    const previous = document.title;
    document.title = fileName;
    return () => {
      document.title = previous;
    };
  }, [fileName]);

  return (
    <div className="no-print" style={{ marginBottom: 16 }}>
      <button className={`btn block ${className}`} onClick={() => window.print()}>
        {label}
      </button>
      <p className="hint center">Na janela que abrir, escolha “Salvar como PDF”.</p>
    </div>
  );
}
