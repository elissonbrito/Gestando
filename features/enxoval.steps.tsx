import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { expect } from 'vitest';
import { LAYETTE_ITEMS } from '@/content/layette';
import { renderApp } from '@/test/renderApp';

const feature = await loadFeature('features/enxoval.feature', { language: 'pt' });
const perfil = { motherName: 'Ana', partnerName: 'Léo', lastPeriod: '2026-06-01' };
const TOTAL_ESSENCIAIS = LAYETTE_ITEMS.filter((i) => i.tier === 'essencial').length;

describeFeature(feature, ({ Background, Scenario, AfterEachScenario }) => {
  let tela: Awaited<ReturnType<typeof renderApp>>;
  AfterEachScenario(() => cleanup());

  Background(({ Given }) => {
    Given('que abrimos a aba Enxoval', async () => {
      tela = await renderApp({ profile: perfil, route: '/enxoval' });
      await screen.findByText('🧸 Enxoval do bebê');
    });
  });

  // Busca pelo texto (e não por papel acessível): com ~100 itens na tela, é bem mais rápido no jsdom.
  const caixaDe = (item: string) => screen.getByText(item).closest('label')!.querySelector('input')!;
  const marcarComprado = async (item: string) => {
    await tela.user.click(caixaDe(item));
    await waitFor(() => expect(caixaDe(item)).toBeChecked());
  };

  Scenario('A lista cobre cama, roupas, móveis e segurança', ({ Then }) => {
    Then('vemos as categorias "Cama e sono", "Roupas", "Móveis e quarto" e "Segurança da casa"', () => {
      for (const titulo of ['Cama e sono', 'Roupas', 'Móveis e quarto', 'Segurança da casa']) {
        expect(screen.getByRole('heading', { level: 2, name: new RegExp(titulo) })).toBeInTheDocument();
      }
    });
  });

  Scenario('Ver só o que é essencial', ({ When, Then, And }) => {
    When('escolhemos ver só os "Essenciais"', async () => {
      await tela.user.click(screen.getByRole('radio', { name: /Essenciais/ }));
    });
    Then('vemos "Berço com selo do Inmetro"', () => {
      expect(screen.getByText('Berço com selo do Inmetro')).toBeInTheDocument();
    });
    And('não vemos "Quarto planejado sob medida"', () => {
      expect(screen.queryByText('Quarto planejado sob medida')).not.toBeInTheDocument();
    });
  });

  Scenario('Marcar uma compra atualiza o progresso', ({ When, Then }) => {
    When('marcamos "Bebê-conforto com selo do Inmetro" como comprado', async () => {
      await marcarComprado('Bebê-conforto com selo do Inmetro');
    });
    Then('o progresso dos essenciais mostra 1 item comprado', async () => {
      const resumo = screen.getByRole('region', { name: /Resumo do enxoval/ });
      expect(await within(resumo).findByText(`1 de ${TOTAL_ESSENCIAIS}`)).toBeInTheDocument();
    });
  });

  Scenario('Esconder o que já foi comprado', ({ When, And, Then }) => {
    When('marcamos "Bebê-conforto com selo do Inmetro" como comprado', async () => {
      await marcarComprado('Bebê-conforto com selo do Inmetro');
    });
    And('escolhemos esconder o que já compramos', async () => {
      await tela.user.click(screen.getByRole('checkbox', { name: /Esconder o que já compramos/ }));
    });
    Then('não vemos "Bebê-conforto com selo do Inmetro"', () => {
      expect(screen.queryByText('Bebê-conforto com selo do Inmetro')).not.toBeInTheDocument();
    });
  });

  Scenario('Orientação de sono seguro', ({ Then }) => {
    Then('somos avisados de que o berço não precisa de "Protetor de berço"', () => {
      const aviso = screen.getByRole('note', { name: /Sono seguro/ });
      expect(within(aviso).getByText(/Protetor de berço/)).toBeInTheDocument();
    });
  });
});
