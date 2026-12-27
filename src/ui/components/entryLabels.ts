import { COMMON_SYMPTOMS, WARNING_SIGNS } from '@/content/care';

const PRESSURE_LABELS: Record<string, string> = {
  'pressao-alta': 'Pressão alta',
  'pressao-muito-alta': 'Pressão muito alta',
};

/** Nome legível de um sintoma ou sinal de alerta guardado no diário. */
export const labelOf = (id: string) =>
  COMMON_SYMPTOMS.find((s) => s.id === id)?.label ?? WARNING_SIGNS.find((s) => s.id === id)?.label ?? PRESSURE_LABELS[id] ?? id;
