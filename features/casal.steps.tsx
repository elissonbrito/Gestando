import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { cleanup, screen } from '@testing-library/react';
import { expect } from 'vitest';
import { Gestando } from '@/application/gestando';
import type { Role } from '@/application/model';
import { MemoryDocumentStore } from '@/infrastructure/memoryStore';
import { FixedClock, renderApp } from '@/test/renderApp';

const feature = await loadFeature('features/casal.feature', { language: 'pt' });
const perfil = { motherName: 'Ana', partnerName: 'Léo', lastPeriod: '2026-06-01' };
const HOJE = '2026-10-19';

describeFeature(feature, ({ Scenario, AfterEachScenario }) => {
  AfterEachScenario(() => cleanup());
  const abrirComo = (role: Role) => renderApp({ today: HOJE, profile: perfil, role });

  Scenario('A mãe é tratada por "você"', ({ Given, When, Then }) => {
    Given('que Ana está gestando há 20 semanas e Léo é a parceria', () => {});
    When('Ana abre o Gestando', async () => {
      await abrirComo('mae');
    });
    Then('ela lê "Você está com 20 semanas"', async () => {
      expect(await screen.findByRole('heading', { name: /Você está com 20 semanas/ })).toBeInTheDocument();
    });
  });

  Scenario('A parceria recebe a mesma informação, falada para ela', ({ Given, When, Then, And }) => {
    Given('que Ana está gestando há 20 semanas e Léo é a parceria', () => {});
    When('Léo abre o Gestando', async () => {
      await abrirComo('parceria');
    });
    Then('ele lê "Ana está com 20 semanas"', async () => {
      expect(await screen.findByRole('heading', { name: /Ana está com 20 semanas/ })).toBeInTheDocument();
    });
    And('ele vê dicas "Para você, que cuida junto"', () => {
      expect(screen.getByRole('heading', { name: /Para você, que cuida junto/ })).toBeInTheDocument();
    });
  });

  Scenario('Os dados do casal podem ser guardados e restaurados', ({ Given, When, Then }) => {
    const clock = FixedClock.at(HOJE);
    const aparelhoA = new Gestando(new MemoryDocumentStore(), clock, () => crypto.randomUUID());
    const aparelhoB = new Gestando(new MemoryDocumentStore(), clock, () => crypto.randomUUID());
    Given('que Ana está gestando há 20 semanas e Léo é a parceria', async () => {
      await aparelhoA.saveProfile(perfil);
    });
    When('o casal baixa uma cópia de segurança e restaura em outro aparelho', async () => {
      await aparelhoB.importBackup(await aparelhoA.exportBackup());
    });
    Then('o outro aparelho mostra a gestação de Ana', async () => {
      expect((await aparelhoB.getProfile())?.motherName).toBe('Ana');
    });
  });
});
