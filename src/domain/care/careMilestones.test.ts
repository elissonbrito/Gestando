import { describe, expect, it } from 'vitest';
import { classifyMilestones, type CareMilestone } from './careMilestones';

const marcos: CareMilestone[] = [
  { id: 'us-morfo-1', kind: 'exame', title: 'Morfológico do 1º tri', fromWeek: 11, toWeek: 14 },
  { id: 'dtpa', kind: 'vacina', title: 'dTpa', fromWeek: 20, toWeek: 40 },
  { id: 'gbs', kind: 'exame', title: 'Estreptococo B', fromWeek: 35, toWeek: 37 },
];

describe('Classificação dos cuidados por semana', () => {
  it('separa o que é para agora, o que vem a seguir e o que ficou para trás', () => {
    const r = classifyMilestones(marcos, { completedWeeks: 21, doneIds: [] });
    expect(r.now.map((m) => m.id)).toEqual(['dtpa']);
    expect(r.upcoming).toEqual([]);
    expect(r.overdue.map((m) => m.id)).toEqual(['us-morfo-1']);
  });

  it('o que já foi feito não aparece como pendente', () => {
    const r = classifyMilestones(marcos, { completedWeeks: 21, doneIds: ['us-morfo-1', 'dtpa'] });
    expect(r.now).toEqual([]);
    expect(r.overdue).toEqual([]);
    expect(r.done.map((m) => m.id)).toEqual(['us-morfo-1', 'dtpa']);
  });

  it('"a seguir" mostra apenas as próximas 6 semanas', () => {
    expect(classifyMilestones(marcos, { completedWeeks: 8, doneIds: [] }).upcoming.map((m) => m.id)).toEqual([
      'us-morfo-1',
    ]);
    expect(classifyMilestones(marcos, { completedWeeks: 30, doneIds: [] }).upcoming.map((m) => m.id)).toEqual([
      'gbs',
    ]);
  });
});
