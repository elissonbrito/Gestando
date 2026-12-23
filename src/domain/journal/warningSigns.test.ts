import { describe, expect, it } from 'vitest';
import { assessBloodPressure, assessSymptoms } from './warningSigns';

describe('Pressão arterial na gestação', () => {
  it.each([
    [110, 70, 'normal'],
    [139, 89, 'normal'],
    [140, 85, 'alta'], // sistólica ≥ 140
    [130, 90, 'alta'], // diastólica ≥ 90
    [160, 100, 'muito-alta'], // ≥ 160/110 em qualquer uma: urgência
    [150, 110, 'muito-alta'],
  ])('%i/%i é %s', (sis, dia, esperado) => {
    expect(assessBloodPressure({ systolic: sis, diastolic: dia }).level).toBe(esperado);
  });

  it('pressão alta orienta procurar a equipe no mesmo dia', () => {
    expect(assessBloodPressure({ systolic: 142, diastolic: 92 }).urgency).toBe('hoje');
  });

  it('pressão muito alta orienta ir à emergência agora', () => {
    expect(assessBloodPressure({ systolic: 165, diastolic: 95 }).urgency).toBe('agora');
  });
});

describe('Sintomas registrados no diário', () => {
  it('sintomas comuns não geram alerta', () => {
    expect(assessSymptoms(['enjoo', 'azia', 'cansaco'])).toEqual({ urgency: 'nenhuma', alarms: [] });
  });

  it('sangramento é sinal de emergência', () => {
    const r = assessSymptoms(['enjoo', 'sangramento']);
    expect(r.urgency).toBe('agora');
    expect(r.alarms).toContain('sangramento');
  });

  it('inchaço repentino pede contato no mesmo dia', () => {
    expect(assessSymptoms(['inchaco-subito']).urgency).toBe('hoje');
  });

  it('a urgência mais grave prevalece', () => {
    expect(assessSymptoms(['inchaco-subito', 'perda-de-liquido']).urgency).toBe('agora');
  });
});
