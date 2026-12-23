import { describe, expect, it } from 'vitest';
import { bodyMassIndex, weightGainGuidance } from './weightGain';

describe('Ganho de peso recomendado (IOM 2009, adotado pelo MS)', () => {
  it('calcula o IMC pré-gestacional', () => {
    expect(bodyMassIndex(65, 165)).toBeCloseTo(23.9, 1);
  });

  it.each([
    [17.5, 'baixo-peso', 12.5, 18],
    [22, 'adequado', 11.5, 16],
    [27, 'sobrepeso', 7, 11.5],
    [32, 'obesidade', 5, 9],
  ])('IMC %f → %s, ganho total de %f a %f kg', (imc, categoria, min, max) => {
    const g = weightGainGuidance({ preBmi: imc, preWeightKg: 60, currentWeightKg: 60, completedWeeks: 10 });
    expect(g.category).toBe(categoria);
    expect(g.totalRangeKg).toEqual([min, max]);
  });

  it('indica se o ganho até agora está dentro da faixa esperada para a semana', () => {
    // adequado: ~1,5 kg no 1º tri e ~0,42 kg/semana depois. Com 24 semanas: 1,5 + 10*0,35..0,5
    const dentro = weightGainGuidance({ preBmi: 22, preWeightKg: 60, currentWeightKg: 66, completedWeeks: 24 });
    expect(dentro.status).toBe('dentro');
    const acima = weightGainGuidance({ preBmi: 22, preWeightKg: 60, currentWeightKg: 72, completedWeeks: 24 });
    expect(acima.status).toBe('acima');
    const abaixo = weightGainGuidance({ preBmi: 22, preWeightKg: 60, currentWeightKg: 60.5, completedWeeks: 24 });
    expect(abaixo.status).toBe('abaixo');
  });
});
