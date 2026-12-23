import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryDocumentStore } from '@/infrastructure/memoryStore';
import { Gestando, ProfileValidationError } from './gestando';
import type { Clock } from './ports';

class FakeClock implements Clock {
  constructor(public ms = Date.UTC(2026, 9, 19, 12)) {}
  now() {
    return this.ms;
  }
  today() {
    return new Date(this.ms).toISOString().slice(0, 10);
  }
  advanceMinutes(min: number) {
    this.ms += min * 60_000;
  }
}

let seq = 0;
const ids = () => `id-${++seq}`;

describe('Gestando (casos de uso)', () => {
  let store: MemoryDocumentStore;
  let clock: FakeClock;
  let app: Gestando;

  beforeEach(() => {
    store = new MemoryDocumentStore();
    clock = new FakeClock();
    app = new Gestando(store, clock, ids);
  });

  describe('perfil da gestação', () => {
    it('salva o perfil com nomes sem espaços extras', async () => {
      await app.saveProfile({ motherName: '  Ana ', lastPeriod: '2026-06-01', partnerName: ' Léo ' });
      expect(await app.getProfile()).toMatchObject({ motherName: 'Ana', partnerName: 'Léo' });
    });

    it('exige o nome de quem está gestando', async () => {
      await expect(app.saveProfile({ motherName: ' ', lastPeriod: '2026-06-01' })).rejects.toThrow(ProfileValidationError);
    });

    it('recusa data inválida ou impossível', async () => {
      await expect(app.saveProfile({ motherName: 'Ana', lastPeriod: '2026-02-30' })).rejects.toThrow(/data/i);
      await expect(app.saveProfile({ motherName: 'Ana', lastPeriod: '2027-01-01' })).rejects.toThrow(/futuro/);
    });
  });

  describe('diário', () => {
    it('registra o dia com alerta quando há sinal de perigo', async () => {
      const entry = await app.addJournalEntry({ symptoms: ['azia', 'sangramento'], mood: 'ansiosa' }, 'mae');
      expect(entry.urgency).toBe('agora');
      expect(entry.alarms).toEqual(['sangramento']);
      expect(entry.date).toBe('2026-10-19');
    });

    it('considera a pressão arterial no alerta', async () => {
      const entry = await app.addJournalEntry({ symptoms: [], bloodPressure: { systolic: 145, diastolic: 92 } }, 'parceria');
      expect(entry.urgency).toBe('hoje');
      expect(entry.alarms).toContain('pressao-alta');
    });

    it('lista do registro mais recente para o mais antigo', async () => {
      await app.addJournalEntry({ symptoms: [], notes: 'primeiro' }, 'mae');
      clock.advanceMinutes(60 * 24);
      await app.addJournalEntry({ symptoms: [], notes: 'segundo' }, 'mae');
      expect((await app.listJournal()).map((e) => e.notes)).toEqual(['segundo', 'primeiro']);
    });

    it('permite apagar um registro', async () => {
      const e = await app.addJournalEntry({ symptoms: [] }, 'mae');
      await app.deleteJournalEntry(e.id);
      expect(await app.listJournal()).toEqual([]);
    });
  });

  describe('cuidados e listas', () => {
    it('marca e desmarca cuidados realizados', async () => {
      await app.toggleCareDone('totg');
      expect(await app.getCareDone()).toEqual(['totg']);
      await app.toggleCareDone('totg');
      expect(await app.getCareDone()).toEqual([]);
    });

    it('marca itens de cada lista separadamente', async () => {
      await app.toggleChecklistItem('mala', 'mala:x');
      await app.toggleChecklistItem('enxoval', 'enxoval:y');
      expect(await app.getChecklist('mala')).toEqual(['mala:x']);
      expect(await app.getChecklist('enxoval')).toEqual(['enxoval:y']);
    });
  });

  describe('consultas', () => {
    it('agenda e lista consultas em ordem de data', async () => {
      await app.saveAppointment({ date: '2026-11-20', title: 'Ultrassom' });
      await app.saveAppointment({ date: '2026-10-25', title: 'Pré-natal' });
      expect((await app.listAppointments()).map((a) => a.title)).toEqual(['Pré-natal', 'Ultrassom']);
    });

    it('edita uma consulta existente mantendo o id', async () => {
      const a = await app.saveAppointment({ date: '2026-11-20', title: 'Ultrassom' });
      await app.saveAppointment({ ...a, place: 'Clínica Bem Nascer' });
      const lista = await app.listAppointments();
      expect(lista).toHaveLength(1);
      expect(lista[0]!.place).toBe('Clínica Bem Nascer');
    });
  });

  describe('contrações', () => {
    it('cronometra uma contração do início ao fim', async () => {
      await app.toggleContraction();
      clock.advanceMinutes(1);
      await app.toggleContraction();
      const s = await app.getContractions();
      expect(s.runningSince).toBeUndefined();
      expect(s.contractions).toHaveLength(1);
      expect(s.contractions[0]!.end - s.contractions[0]!.start).toBe(60_000);
    });

    it('zera o registro de contrações', async () => {
      await app.toggleContraction();
      await app.resetContractions();
      expect(await app.getContractions()).toEqual({ contractions: [] });
    });
  });

  describe('movimentos do bebê', () => {
    it('conta movimentos em uma sessão', async () => {
      const s = await app.startKickSession();
      await app.addKick(s.id);
      await app.addKick(s.id);
      expect((await app.listKickSessions())[0]!.kicks).toHaveLength(2);
    });
  });

  describe('cópia de segurança', () => {
    it('exporta e importa todos os dados', async () => {
      await app.saveProfile({ motherName: 'Ana', lastPeriod: '2026-06-01' });
      await app.addJournalEntry({ symptoms: ['enjoo'] }, 'mae');
      const backup = await app.exportBackup();

      const outro = new Gestando(new MemoryDocumentStore(), clock, ids);
      await outro.importBackup(backup);
      expect((await outro.getProfile())?.motherName).toBe('Ana');
      expect(await outro.listJournal()).toHaveLength(1);
    });

    it('recusa arquivos que não são do Gestando', async () => {
      await expect(app.importBackup({ qualquer: 1 } as never)).rejects.toThrow(/Gestando/);
    });
  });
});
