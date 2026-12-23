import { toggleItem } from '@/domain/checklist/checklist';
import { assessBloodPressure, assessSymptoms, mostUrgent, type BloodPressure } from '@/domain/journal/warningSigns';
import { gestationalAgeOn } from '@/domain/pregnancy/gestationalAge';
import { isValidIsoDate } from '@/domain/shared/localDate';
import { CHECKLISTS } from '@/content/checklists';
import { LAYETTE_LIST_ID } from '@/content/layette';
import {
  KEYS,
  type Appointment,
  type ContractionSession,
  type JournalEntry,
  type KickSession,
  type PregnancyProfile,
  type Role,
} from './model';
import type { Clock, DocumentStore, IdGenerator } from './ports';

export class ProfileValidationError extends Error {
  override name = 'ProfileValidationError';
}

export interface JournalInput {
  mood?: string;
  symptoms: string[];
  notes?: string;
  weightKg?: number;
  bloodPressure?: BloodPressure;
}

export interface Backup {
  app: 'gestando';
  version: 1;
  exportedAt: number;
  docs: Record<string, unknown>;
}

const byNewest = (a: JournalEntry, b: JournalEntry) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
const byDate = (a: Appointment, b: Appointment) =>
  a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '');
const trimOrUndefined = (s?: string) => s?.trim() || undefined;

/** Casos de uso do Gestando. A UI só conversa com esta classe. */
export class Gestando {
  constructor(
    private readonly store: DocumentStore,
    private readonly clock: Clock,
    private readonly newId: IdGenerator,
  ) {}

  subscribe(listener: () => void) {
    return this.store.subscribe(listener);
  }

  // ---------- Perfil ----------

  getProfile() {
    return this.store.get<PregnancyProfile>(KEYS.profile);
  }

  async saveProfile(input: PregnancyProfile): Promise<PregnancyProfile> {
    const profile: PregnancyProfile = {
      ...input,
      motherName: input.motherName.trim(),
      partnerName: trimOrUndefined(input.partnerName),
      babyName: trimOrUndefined(input.babyName),
    };
    if (!profile.motherName) throw new ProfileValidationError('Conte pra gente o nome de quem está gestando.');
    if (!isValidIsoDate(profile.lastPeriod)) throw new ProfileValidationError('Essa data não parece válida.');
    gestationalAgeOn(profile.lastPeriod, this.clock.today()); // valida futuro e limite de semanas

    await this.store.put(KEYS.profile, profile);
    return profile;
  }

  // ---------- Diário ----------

  async addJournalEntry(input: JournalInput, author: Role): Promise<JournalEntry> {
    const symptoms = assessSymptoms(input.symptoms);
    const pressure = input.bloodPressure ? assessBloodPressure(input.bloodPressure) : undefined;
    const alarms = [...symptoms.alarms];
    if (pressure && pressure.level !== 'normal') alarms.push(`pressao-${pressure.level}`);

    const entry: JournalEntry = {
      ...input,
      notes: trimOrUndefined(input.notes),
      id: this.newId(),
      date: this.clock.today(),
      createdAt: this.clock.now(),
      author,
      urgency: mostUrgent(symptoms.urgency, pressure?.urgency ?? 'nenhuma'),
      alarms,
    };
    await this.store.put(KEYS.journal(entry.id), entry);
    return entry;
  }

  async listJournal(): Promise<JournalEntry[]> {
    return (await this.store.list<JournalEntry>(KEYS.journalPrefix)).sort(byNewest);
  }

  deleteJournalEntry(id: string) {
    return this.store.remove(KEYS.journal(id));
  }

  // ---------- Cuidados e listas ----------

  async getCareDone(): Promise<string[]> {
    return (await this.store.get<string[]>(KEYS.careDone)) ?? [];
  }

  async toggleCareDone(id: string) {
    await this.store.put(KEYS.careDone, toggleItem(await this.getCareDone(), id));
  }

  async getChecklist(listId: string): Promise<string[]> {
    return (await this.store.get<string[]>(KEYS.checklist(listId))) ?? [];
  }

  async toggleChecklistItem(listId: string, itemId: string) {
    await this.store.put(KEYS.checklist(listId), toggleItem(await this.getChecklist(listId), itemId));
  }

  // ---------- Consultas ----------

  async saveAppointment(input: Omit<Appointment, 'id'> & { id?: string }): Promise<Appointment> {
    if (!isValidIsoDate(input.date)) throw new ProfileValidationError('Informe uma data válida para a consulta.');
    const appointment: Appointment = { ...input, title: input.title.trim() || 'Consulta', id: input.id ?? this.newId() };
    await this.store.put(KEYS.appointment(appointment.id), appointment);
    return appointment;
  }

  async listAppointments(): Promise<Appointment[]> {
    return (await this.store.list<Appointment>(KEYS.appointmentPrefix)).sort(byDate);
  }

  removeAppointment(id: string) {
    return this.store.remove(KEYS.appointment(id));
  }

  // ---------- Contrações ----------

  async getContractions(): Promise<ContractionSession> {
    return (await this.store.get<ContractionSession>(KEYS.contractions)) ?? { contractions: [] };
  }

  /** Inicia a contração se nenhuma estiver em andamento; senão, finaliza a atual. */
  async toggleContraction() {
    const session = await this.getContractions();
    const now = this.clock.now();
    const next: ContractionSession =
      session.runningSince === undefined
        ? { ...session, runningSince: now }
        : { contractions: [...session.contractions, { start: session.runningSince, end: now }] };
    await this.store.put(KEYS.contractions, next);
  }

  resetContractions() {
    return this.store.put<ContractionSession>(KEYS.contractions, { contractions: [] });
  }

  // ---------- Movimentos do bebê ----------

  async startKickSession(): Promise<KickSession> {
    const session: KickSession = { id: this.newId(), startedAt: this.clock.now(), kicks: [] };
    await this.store.put(KEYS.kick(session.id), session);
    return session;
  }

  async addKick(sessionId: string) {
    await this.updateKickSession(sessionId, (s) => ({ ...s, kicks: [...s.kicks, this.clock.now()] }));
  }

  async finishKickSession(sessionId: string) {
    await this.updateKickSession(sessionId, (s) => ({ ...s, finishedAt: this.clock.now() }));
  }

  async listKickSessions(): Promise<KickSession[]> {
    return (await this.store.list<KickSession>(KEYS.kickPrefix)).sort((a, b) => b.startedAt - a.startedAt);
  }

  private async updateKickSession(id: string, change: (s: KickSession) => KickSession) {
    const session = await this.store.get<KickSession>(KEYS.kick(id));
    if (!session) return;
    await this.store.put(KEYS.kick(id), change(session));
  }

  // ---------- Cópia de segurança ----------

  async exportBackup(): Promise<Backup> {
    const docs: Record<string, unknown> = {};
    const singleKeys = [KEYS.profile, KEYS.careDone, KEYS.contractions, ...[...CHECKLISTS.map((c) => c.id), LAYETTE_LIST_ID].map(KEYS.checklist)];
    for (const key of singleKeys) {
      const value = await this.store.get(key);
      if (value !== undefined) docs[key] = value;
    }
    for (const e of await this.listJournal()) docs[KEYS.journal(e.id)] = e;
    for (const a of await this.listAppointments()) docs[KEYS.appointment(a.id)] = a;
    for (const k of await this.listKickSessions()) docs[KEYS.kick(k.id)] = k;
    return { app: 'gestando', version: 1, exportedAt: this.clock.now(), docs };
  }

  async importBackup(backup: Backup) {
    if (backup?.app !== 'gestando' || typeof backup.docs !== 'object') {
      throw new ProfileValidationError('Este arquivo não é uma cópia de segurança do Gestando.');
    }
    for (const [key, value] of Object.entries(backup.docs)) await this.store.put(key, value);
  }
}
