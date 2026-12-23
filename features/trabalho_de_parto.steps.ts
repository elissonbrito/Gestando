import { describeFeature, loadFeature } from '@amiceli/vitest-cucumber';
import { expect } from 'vitest';
import { Gestando } from '@/application/gestando';
import { analyzeContractions } from '@/domain/contractions/contractions';
import { evaluateKickSession } from '@/domain/kicks/kickCounter';
import { MemoryDocumentStore } from '@/infrastructure/memoryStore';
import { FixedClock } from '@/test/renderApp';

const feature = await loadFeature('features/trabalho_de_parto.feature', { language: 'pt' });

describeFeature(feature, ({ Scenario }) => {
  let clock: FixedClock;
  let app: Gestando;
  let sessionId = '';

  const novoApp = () => {
    clock = FixedClock.at('2027-03-01', 8);
    app = new Gestando(new MemoryDocumentStore(), clock, () => crypto.randomUUID());
  };

  /** Simula a pessoa tocando no botão: começa, espera, termina, espera… */
  const cronometrar = async (qtd: number, aCadaMin: number, duracaoSeg: number) => {
    novoApp();
    for (let i = 0; i < qtd; i++) {
      await app.toggleContraction();
      clock.ms += duracaoSeg * 1000;
      await app.toggleContraction();
      clock.ms += aCadaMin * 60_000 - duracaoSeg * 1000;
    }
  };
  const conselho = async () => analyzeContractions((await app.getContractions()).contractions, clock.now()).advice;

  const mexer = async (vezes: number, emMinutos: number) => {
    for (let i = 0; i < vezes; i++) {
      clock.advanceMinutes(emMinutos / vezes);
      await app.addKick(sessionId);
    }
    if (vezes === 0) clock.advanceMinutes(emMinutos);
  };
  const avaliacao = async () => {
    const s = (await app.listKickSessions())[0]!;
    return evaluateKickSession({ startedAt: s.startedAt, kicks: s.kicks, now: clock.now() }).status;
  };

  Scenario('Contrações regulares há uma hora indicam a hora de ir', ({ Given, Then }) => {
    Given('que cronometramos 13 contrações a cada 5 minutos durando 60 segundos', () => cronometrar(13, 5, 60));
    Then('o Gestando orienta ir para a maternidade', async () => {
      expect(await conselho()).toBe('maternidade');
    });
  });

  Scenario('Contrações irregulares pedem apenas observação', ({ Given, Then }) => {
    Given('que cronometramos 4 contrações a cada 15 minutos durando 30 segundos', () => cronometrar(4, 15, 30));
    Then('o Gestando orienta observar com calma', async () => {
      expect(await conselho()).toBe('observe');
    });
  });

  Scenario('Dez movimentos em menos de duas horas', ({ Given, When, Then }) => {
    Given('que começamos a contar os movimentos', async () => {
      novoApp();
      sessionId = (await app.startKickSession()).id;
    });
    When('o bebê se mexer 10 vezes em 40 minutos', () => mexer(10, 40));
    Then('a contagem fica tranquila', async () => {
      expect(await avaliacao()).toBe('ok');
    });
  });

  Scenario('Poucos movimentos em duas horas', ({ Given, When, Then }) => {
    Given('que começamos a contar os movimentos', async () => {
      novoApp();
      sessionId = (await app.startKickSession()).id;
    });
    When('o bebê se mexer 4 vezes em 125 minutos', () => mexer(4, 125));
    Then('o Gestando orienta procurar atendimento', async () => {
      expect(await avaliacao()).toBe('procure-atendimento');
    });
  });
});
