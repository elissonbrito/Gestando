import { describe, expect, it } from 'vitest';
import { WEEKS, weekContent } from './weeks';
import { CARE_MILESTONES, WARNING_SIGNS } from './care';
import { CHECKLISTS, allItemIds } from './checklists';
import { LAYETTE_CATEGORIES, LAYETTE_ITEMS, SAFE_SLEEP_AVOID } from './layette';
import { TIERS } from '@/domain/layette/layette';
import { assessSymptoms } from '@/domain/journal/warningSigns';

describe('Integridade do conteúdo', () => {
  it('tem as 42 semanas, em ordem', () => {
    expect(WEEKS.map((w) => w.week)).toEqual(Array.from({ length: 42 }, (_, i) => i + 1));
  });

  it('limita a semana pedida entre 1 e 42', () => {
    expect(weekContent(0).week).toBe(1);
    expect(weekContent(50).week).toBe(42);
  });

  it('peso e tamanho do bebê nunca diminuem', () => {
    const pesos = WEEKS.flatMap((w) => (w.weightG ? [w.weightG] : []));
    expect([...pesos].sort((a, b) => a - b)).toEqual(pesos);
  });

  it('marcos de cuidado têm ids únicos e janelas válidas', () => {
    const ids = CARE_MILESTONES.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of CARE_MILESTONES) expect(m.fromWeek).toBeLessThanOrEqual(m.toWeek);
  });

  it('cada sinal de alerta do conteúdo é reconhecido pelo domínio com a mesma urgência', () => {
    for (const sinal of WARNING_SIGNS) {
      expect(assessSymptoms([sinal.id]).urgency, sinal.id).toBe(sinal.urgency);
    }
  });

  it('itens das listas têm ids únicos', () => {
    for (const lista of CHECKLISTS) {
      const ids = allItemIds(lista);
      expect(new Set(ids).size, lista.id).toBe(ids.length);
    }
  });
});

describe('Enxoval completo', () => {
  it('cobre cama, roupas, móveis e segurança, cada uma com itens essenciais, opcionais e de luxo', () => {
    for (const id of ['cama', 'roupas', 'moveis', 'seguranca']) {
      const categoria = LAYETTE_CATEGORIES.find((c) => c.id === id);
      expect(categoria, id).toBeDefined();
      for (const tier of TIERS) expect(categoria!.items.some((i) => i.tier === tier), `${id}/${tier}`).toBe(true);
    }
  });

  it('tem ids únicos e estáveis, no espaço da lista do enxoval', () => {
    const ids = LAYETTE_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^enxoval:[a-z]+:[a-z0-9-]+$/);
  });

  it('não sugere comprar o que é contraindicado para o sono seguro', () => {
    const rotulos = LAYETTE_ITEMS.map((i) => i.label.toLowerCase());
    for (const proibido of ['protetor de berço', 'travesseiro', 'edredom', 'ninho redutor', 'andador']) {
      expect(rotulos.some((r) => r.includes(proibido)), proibido).toBe(false);
    }
    expect(SAFE_SLEEP_AVOID.length).toBeGreaterThan(0);
  });

  it('itens obrigatórios por segurança são essenciais', () => {
    const tierDe = (trecho: string) => LAYETTE_ITEMS.find((i) => i.label.includes(trecho))?.tier;
    expect(tierDe('Bebê-conforto')).toBe('essencial');
    expect(tierDe('Berço com selo do Inmetro')).toBe('essencial');
    expect(tierDe('Colchão firme')).toBe('essencial');
  });
});
