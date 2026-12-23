import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { Gestando } from '@/application/gestando';
import type { JournalEntry } from '@/application/model';
import { MemoryDocumentStore } from '@/infrastructure/memoryStore';
import { FixedClock } from '@/test/renderApp';

const feature = await loadFeature('features/sinais_de_alerta.feature', { language: 'pt' });

describeFeature(feature, ({ Scenario }) => {
  const app = new Gestando(new MemoryDocumentStore(), FixedClock.at('2026-10-19'), () => crypto.randomUUID());
  let registro: JournalEntry;
  const sintomas = (lista: string) => app.addJournalEntry({ symptoms: lista.split(',').map((s) => s.trim()) }, 'mae');
  const pressao = (systolic: number, diastolic: number) =>
    app.addJournalEntry({ symptoms: [], bloodPressure: { systolic, diastolic } }, 'mae');

  Scenario('Sintomas comuns não assustam', ({ Given, Then }) => {
    Given('que registrei os sintomas "enjoo, azia"', async () => {
      registro = await sintomas('enjoo, azia');
    });
    Then('não recebo nenhum alerta', () => {
      expect(registro.urgency).toBe('nenhuma');
    });
  });

  Scenario('Sangramento pede atendimento imediato', ({ Given, Then }) => {
    Given('que registrei os sintomas "enjoo, sangramento"', async () => {
      registro = await sintomas('enjoo, sangramento');
    });
    Then('sou orientada a procurar atendimento agora', () => {
      expect(registro.urgency).toBe('agora');
    });
  });

  Scenario('Pressão alta pede contato com a equipe no mesmo dia', ({ Given, Then }) => {
    Given('que registrei a pressão 142 por 92', async () => {
      registro = await pressao(142, 92);
    });
    Then('sou orientada a falar com a equipe hoje', () => {
      expect(registro.urgency).toBe('hoje');
    });
  });

  Scenario('Pressão muito alta é emergência', ({ Given, Then }) => {
    Given('que registrei a pressão 165 por 112', async () => {
      registro = await pressao(165, 112);
    });
    Then('sou orientada a procurar atendimento agora', () => {
      expect(registro.urgency).toBe('agora');
    });
  });
});
