import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { buildOverview, type Overview } from '@/application/overview';

const feature = await loadFeature('features/acompanhamento_semanal.feature', { language: 'pt' });

describeFeature(feature, ({ Scenario, ScenarioOutline }) => {
  let dum = '';
  let visao: Overview;
  const calcular = (hoje: string) => {
    visao = buildOverview({ profile: { motherName: 'Ana', lastPeriod: dum }, today: hoje, careDone: [], appointments: [] });
  };

  Scenario('Calcular as semanas a partir da última menstruação', ({ Given, When, Then, And }) => {
    Given('que a última menstruação foi em "2026-06-01"', () => {
      dum = '2026-06-01';
    });
    When('hoje for "2026-08-01"', () => calcular('2026-08-01'));
    Then('a gestação está com 8 semanas e 5 dias', () => {
      expect([visao.age.weeks, visao.age.days]).toEqual([8, 5]);
    });
    And('estamos vivendo a 9ª semana', () => {
      expect(visao.age.currentWeek).toBe(9);
    });
    And('a data provável do parto é "2027-03-08"', () => {
      expect(visao.age.dueDate).toBe('2027-03-08');
    });
  });

  ScenarioOutline('Saber em qual trimestre estamos', ({ Given, When, Then }, variables) => {
    Given('que a última menstruação foi em "2026-06-01"', () => {
      dum = '2026-06-01';
    });
    When('hoje for "<hoje>"', () => calcular(variables.hoje));
    Then('estamos no <trimestre>º trimestre', () => {
      expect(visao.age.trimester).toBe(Number(variables.trimestre));
    });
  });

  Scenario('O conteúdo da semana sempre tem algo para quem cuida junto', ({ Given, When, Then, And }) => {
    Given('que a última menstruação foi em "2026-06-01"', () => {
      dum = '2026-06-01';
    });
    When('hoje for "2026-10-19"', () => calcular('2026-10-19'));
    Then('o bebê tem o tamanho de "uma banana"', () => {
      expect(visao.week.fruit).toBe('uma banana');
    });
    And('existe uma mensagem para o pai ou parceria', () => {
      expect(visao.week.partner.length).toBeGreaterThan(10);
    });
  });
});
