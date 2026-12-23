import type { Clock } from '@/application/ports';
import { toIsoDate } from '@/domain/shared/localDate';

export const systemClock: Clock = {
  now: () => Date.now(),
  today: () => toIsoDate(new Date()),
};

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
