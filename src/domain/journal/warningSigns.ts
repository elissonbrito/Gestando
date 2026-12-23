export type Urgency = 'nenhuma' | 'hoje' | 'agora';

export interface BloodPressure {
  systolic: number;
  diastolic: number;
}

export type BloodPressureLevel = 'normal' | 'alta' | 'muito-alta';

const HIGH = { systolic: 140, diastolic: 90 };
const SEVERE = { systolic: 160, diastolic: 110 };

export function assessBloodPressure({ systolic, diastolic }: BloodPressure): {
  level: BloodPressureLevel;
  urgency: Urgency;
} {
  if (systolic >= SEVERE.systolic || diastolic >= SEVERE.diastolic) {
    return { level: 'muito-alta', urgency: 'agora' };
  }
  if (systolic >= HIGH.systolic || diastolic >= HIGH.diastolic) {
    return { level: 'alta', urgency: 'hoje' };
  }
  return { level: 'normal', urgency: 'nenhuma' };
}

/** Sintomas que exigem atendimento imediato (Caderneta da Gestante — sinais de alerta). */
const EMERGENCY_SYMPTOMS = new Set([
  'sangramento',
  'perda-de-liquido',
  'dor-de-cabeca-forte-visao',
  'febre',
  'convulsao',
  'dor-abdominal-forte',
  'bebe-mexendo-menos',
  'falta-de-ar',
]);

/** Sintomas que pedem contato com a equipe no mesmo dia. */
const SAME_DAY_SYMPTOMS = new Set(['inchaco-subito', 'ardencia-urinar', 'vomitos-persistentes', 'coceira-intensa']);

export function assessSymptoms(symptomIds: readonly string[]): { urgency: Urgency; alarms: string[] } {
  const emergency = symptomIds.filter((s) => EMERGENCY_SYMPTOMS.has(s));
  if (emergency.length > 0) return { urgency: 'agora', alarms: emergency };

  const sameDay = symptomIds.filter((s) => SAME_DAY_SYMPTOMS.has(s));
  if (sameDay.length > 0) return { urgency: 'hoje', alarms: sameDay };

  return { urgency: 'nenhuma', alarms: [] };
}

export function mostUrgent(...urgencies: Urgency[]): Urgency {
  if (urgencies.includes('agora')) return 'agora';
  if (urgencies.includes('hoje')) return 'hoje';
  return 'nenhuma';
}
