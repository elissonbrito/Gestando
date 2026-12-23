import type { IsoDate } from '@/domain/shared/localDate';
import type { BloodPressure, Urgency } from '@/domain/journal/warningSigns';
import type { Contraction } from '@/domain/contractions/contractions';

export type Role = 'mae' | 'parceria';

export interface PregnancyProfile {
  motherName: string;
  partnerName?: string;
  babyName?: string;
  lastPeriod: IsoDate;
  rhNegative?: boolean;
  preWeightKg?: number;
  heightCm?: number;
}

export interface JournalEntry {
  id: string;
  date: IsoDate;
  createdAt: number;
  author: Role;
  mood?: string;
  symptoms: string[];
  notes?: string;
  weightKg?: number;
  bloodPressure?: BloodPressure;
  urgency: Urgency;
  alarms: string[];
}

export interface Appointment {
  id: string;
  date: IsoDate;
  time?: string;
  title: string;
  place?: string;
  notes?: string;
  questions?: string;
}

export interface KickSession {
  id: string;
  startedAt: number;
  kicks: number[];
  finishedAt?: number;
}

export interface ContractionSession {
  contractions: Contraction[];
  /** Início da contração em andamento, se houver. */
  runningSince?: number;
}

export const KEYS = {
  profile: 'profile',
  careDone: 'care-done',
  checklist: (id: string) => `checklist:${id}`,
  contractions: 'contractions',
  journalPrefix: 'journal:',
  journal: (id: string) => `journal:${id}`,
  appointmentPrefix: 'appointment:',
  appointment: (id: string) => `appointment:${id}`,
  kickPrefix: 'kicks:',
  kick: (id: string) => `kicks:${id}`,
} as const;
