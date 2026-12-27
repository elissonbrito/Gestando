import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderApp } from '@/test/renderApp';

const ana = { motherName: 'Ana', partnerName: 'Léo', lastPeriod: '2026-06-01' };

afterEach(() => vi.unstubAllGlobals());

describe('Exportar PDF', () => {
  it.each(['/relatorio', '/listas/plano-parto'])('%s leva a marca Gestando e o crédito da Elitech', async (route) => {
    await renderApp({ profile: ana, route });
    expect(await screen.findByTestId('print-header')).toHaveTextContent(/Gestando.*Gerado em 19\/10\/2026/);
    expect(screen.getByTestId('print-footer')).toHaveTextContent('Desenvolvido por Elitech');
  });

  it('abre a impressão com um nome de arquivo reconhecível e restaura o título ao sair', async () => {
    document.title = 'Gestando';
    const print = vi.fn();
    vi.stubGlobal('print', print);
    const { user, unmount } = await renderApp({ profile: ana, route: '/relatorio' });
    await user.click(await screen.findByRole('button', { name: /salvar em pdf/i }));
    expect(print).toHaveBeenCalledOnce();
    expect(document.title).toBe('Gestando - Resumo para a consulta - 2026-10-19');
    unmount();
    expect(document.title).toBe('Gestando');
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
