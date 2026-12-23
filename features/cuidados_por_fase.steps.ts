import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { buildOverview } from '@/application/overview';
import { recommendedVisitIntervalDays } from '@/domain/care/prenatalVisits';
import { addDays } from '@/domain/shared/localDate';
import { CARE_MILESTONES } from '@/content/care';

const feature = await loadFeature('features/cuidados_por_fase.feature', { language: 'pt' });
const DUM = '2026-06-01';
const idDe = (titulo: string) => CARE_MILESTONES.find((c) => c.title === titulo)!.id;

describeFeature(feature, ({ Scenario, ScenarioOutline }) => {
  let semanas = 0;
  let feitos: string[] = [];
  const visao = () =>
    buildOverview({
      profile: { motherName: 'Ana', lastPeriod: DUM },
      today: addDays(DUM, semanas * 7),
      careDone: feitos,
      appointments: [],
    });

  ScenarioOutline('Cuidados da fase atual', ({ Given, Then }, variables) => {
    Given('uma gestação com <semanas> semanas completas', () => {
      semanas = Number(variables.semanas);
      feitos = [];
    });
    Then('"<cuidado>" aparece como cuidado para agora', () => {
      expect(visao().care.now.map((c) => c.title)).toContain(variables.cuidado);
    });
  });

  Scenario('O que já foi feito sai da lista de pendências', ({ Given, When, Then }) => {
    Given('uma gestação com 25 semanas completas', () => {
      semanas = 25;
      feitos = [];
    });
    When('marcamos "Curva glicêmica (TOTG 75 g)" como feito', () => {
      feitos = [idDe('Curva glicêmica (TOTG 75 g)')];
    });
    Then('"Curva glicêmica (TOTG 75 g)" aparece entre os cuidados já realizados', () => {
      const v = visao();
      expect(v.care.done.map((c) => c.title)).toContain('Curva glicêmica (TOTG 75 g)');
      expect(v.care.now.map((c) => c.title)).not.toContain('Curva glicêmica (TOTG 75 g)');
    });
  });

  Scenario('Consultas ficam mais frequentes no fim da gestação', ({ Given, Then }) => {
    Given('uma gestação com 37 semanas completas', () => {
      semanas = 37;
    });
    Then('a próxima consulta é sugerida 7 dias depois da última', () => {
      expect(recommendedVisitIntervalDays(semanas)).toBe(7);
    });
  });
});
