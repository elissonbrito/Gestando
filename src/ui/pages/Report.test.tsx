import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { createPdf } from '@/infrastructure/pdf';
import { renderApp } from '@/test/renderApp';

vi.mock('@/infrastructure/pdf', () => ({
  loadFonts: vi.fn(async () => undefined),
  createPdf: vi.fn(async (c: { fileName: string }) => new File(['%PDF'], `${c.fileName}.pdf`, { type: 'application/pdf' })),
}));

const ana = { motherName: 'Ana', partnerName: 'Léo', lastPeriod: '2026-06-01' };

let downloads: string[];

beforeEach(() => {
  downloads = [];
  URL.createObjectURL = () => 'blob:teste';
  URL.revokeObjectURL = () => undefined;
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    downloads.push(this.download);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Exportar PDF', () => {
  it.each(['/relatorio', '/listas/plano-parto'])('%s leva a marca Gestando e o crédito da Elitech', async (route) => {
    await renderApp({ profile: ana, route });
    expect(await screen.findByTestId('print-header')).toHaveTextContent(/Gestando.*Gerado em 19\/10\/2026/);
    expect(screen.getByTestId('print-footer')).toHaveTextContent('Desenvolvido por Elitech');
  });

  it('gera o arquivo e baixa com um nome reconhecível, sem depender da impressão do navegador', async () => {
    const print = vi.fn();
    vi.stubGlobal('print', print);
    const { user } = await renderApp({ profile: ana, route: '/relatorio' });
    await user.click(await screen.findByRole('button', { name: /baixar pdf/i }));
    expect(await screen.findByText(/pdf pronto/i)).toBeInTheDocument();
    expect(downloads).toEqual(['Gestando - Resumo para a consulta - 2026-10-19.pdf']);
    expect(screen.getByRole('link', { name: /abrir pdf/i })).toHaveAttribute('href', 'blob:teste');
    expect(print).not.toHaveBeenCalled();
  });

  it('no iPhone abre a folha de compartilhar, e cancelar não é erro', async () => {
    const share = vi.fn().mockRejectedValue(new DOMException('cancelado', 'AbortError'));
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { canShare: () => true, share }));
    Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' });
    const { user } = await renderApp({ profile: ana, route: '/listas/plano-parto' });
    await user.click(await screen.findByRole('button', { name: /baixar pdf/i }));
    expect(await screen.findByText(/pdf pronto/i)).toBeInTheDocument();
    expect(share.mock.calls[0]![0].files[0].name).toBe('Gestando - Plano de parto.pdf');
    expect(downloads).toEqual([]);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('avisa quando não consegue gerar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(createPdf).mockRejectedValueOnce(new Error('sem rede'));
    const { user } = await renderApp({ profile: ana, route: '/relatorio' });
    await user.click(await screen.findByRole('button', { name: /baixar pdf/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/não foi possível gerar/i);
  });

  it('mostra nomes legíveis nos sinais de alerta, e não códigos internos', async () => {
    const { app } = await renderApp({ profile: ana, route: '/relatorio' });
    await screen.findByRole('heading', { name: /resumo para a consulta/i });
    await app.addJournalEntry(
      { symptoms: ['dor-de-cabeca-forte-visao'], bloodPressure: { systolic: 165, diastolic: 112 }, weightKg: 65.5 },
      'mae',
    );
    expect(await screen.findByText(/19\/10\/2026: Dor de cabeça forte.*Pressão muito alta/)).toBeInTheDocument();
    expect(screen.getByRole('row', { name: '19/10/2026 165/112 mmHg 65,5 kg' })).toBeInTheDocument();
    expect(screen.queryByText(/dor-de-cabeca|pressao-/)).not.toBeInTheDocument();
  });
});
