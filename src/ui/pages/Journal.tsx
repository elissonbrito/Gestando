import { useState, type FormEvent } from 'react';
import type { JournalEntry } from '@/application/model';
import { COMMON_SYMPTOMS, MOODS, WARNING_SIGNS } from '@/content/care';
import { formatDateLong } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';
import { MoonIllustration } from '../components/Illustrations';
import { UrgencyBanner } from '../components/UrgencyBanner';

const labelOf = (id: string) =>
  COMMON_SYMPTOMS.find((s) => s.id === id)?.label ??
  WARNING_SIGNS.find((s) => s.id === id)?.label ??
  ({ 'pressao-alta': 'Pressão alta', 'pressao-muito-alta': 'Pressão muito alta' } as Record<string, string>)[id] ??
  id;

const toNumber = (s: string) => (s.trim() === '' ? undefined : Number(s.replace(',', '.')));

export function Journal() {
  const { app, role } = useGestando();
  const { data } = useData(async (a) => ({ entries: await a.listJournal(), profile: await a.getProfile() }));
  const [mood, setMood] = useState<string>();
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [weight, setWeight] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [saved, setSaved] = useState<JournalEntry>();
  const [showAlarms, setShowAlarms] = useState(false);

  const toggle = (id: string) => setSymptoms((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const sis = toNumber(systolic);
  const dia = toNumber(diastolic);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const entry = await app.addJournalEntry(
      {
        mood,
        symptoms,
        notes,
        weightKg: toNumber(weight),
        bloodPressure: sis && dia ? { systolic: sis, diastolic: dia } : undefined,
      },
      role,
    );
    setSaved(entry);
    setMood(undefined);
    setSymptoms([]);
    setNotes('');
    setWeight('');
    setSystolic('');
    setDiastolic('');
  };

  const selectedRelief = COMMON_SYMPTOMS.filter((s) => symptoms.includes(s.id) && s.relief);
  const mother = data?.profile?.motherName ?? 'ela';

  return (
    <>
      <h1>Diário</h1>
      <p className="muted">
        {role === 'mae' ? 'Como você está se sentindo hoje?' : `Como ${mother} está se sentindo hoje?`} Registrar ajuda a
        perceber padrões e a conversar com a equipe.
      </p>

      {saved && (
        <>
          <UrgencyBanner urgency={saved.urgency} />
          {saved.urgency === 'nenhuma' && (
            <div className="card sage" role="status">
              <strong>Registrado com carinho 💚</strong>
            </div>
          )}
        </>
      )}

      <form className="card" onSubmit={submit} aria-label="Novo registro do diário">
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
          <legend style={{ fontWeight: 800, marginBottom: 8 }}>Humor</legend>
          <div className="chips">
            {MOODS.map((m) => (
              <button key={m.id} type="button" className="chip" aria-pressed={mood === m.id} onClick={() => setMood(mood === m.id ? undefined : m.id)}>
                {m.emoji} {m.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset style={{ border: 0, padding: 0, margin: '0 0 16px' }}>
          <legend style={{ fontWeight: 800, marginBottom: 8 }}>Sintomas</legend>
          <div className="chips">
            {COMMON_SYMPTOMS.map((s) => (
              <button key={s.id} type="button" className="chip" aria-pressed={symptoms.includes(s.id)} onClick={() => toggle(s.id)}>
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
          {selectedRelief.length > 0 && (
            <div className="card sun small" style={{ margin: '12px 0 0' }}>
              {selectedRelief.map((s) => (
                <p key={s.id} style={{ margin: '0 0 4px' }}>
                  <strong>{s.label}:</strong> {s.relief}
                </p>
              ))}
            </div>
          )}
          <button type="button" className="btn ghost small" style={{ marginTop: 12 }} aria-expanded={showAlarms} onClick={() => setShowAlarms((v) => !v)}>
            {showAlarms ? 'Esconder' : 'Algo preocupa?'} Sinais de alerta
          </button>
          {showAlarms && (
            <div className="chips" style={{ marginTop: 10 }}>
              {WARNING_SIGNS.map((s) => (
                <button key={s.id} type="button" className="chip alert" aria-pressed={symptoms.includes(s.id)} onClick={() => toggle(s.id)}>
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </fieldset>

        <div className="row">
          <div className="field">
            <label htmlFor="peso">Peso (kg)</label>
            <input id="peso" type="number" step="0.1" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pas">Pressão</label>
            <div className="row" style={{ gap: 6 }}>
              <input id="pas" aria-label="Pressão máxima (sistólica)" placeholder="12x" type="number" inputMode="numeric" value={systolic} onChange={(e) => setSystolic(e.target.value)} />
              <input aria-label="Pressão mínima (diastólica)" placeholder="8x" type="number" inputMode="numeric" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} />
            </div>
            <p className="hint">Em mmHg, ex.: 120 e 80 (o "12 por 8").</p>
          </div>
        </div>

        <div className="field">
          <label htmlFor="notas">Anotações</label>
          <textarea id="notas" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Um pensamento, uma dúvida para a consulta, um momento bonito…" />
        </div>
        <button className="btn block" type="submit">
          Salvar registro
        </button>
      </form>

      <h2>Histórico</h2>
      {data?.entries.length === 0 && (
        <div className="card soft center">
          <MoonIllustration />
          <p className="muted" style={{ margin: 0 }}>Ainda não há registros. O primeiro pode ser hoje. 🌙</p>
        </div>
      )}
      {data?.entries.map((e) => <EntryCard key={e.id} entry={e} onDelete={() => void app.deleteJournalEntry(e.id)} />)}
    </>
  );
}

function EntryCard({ entry, onDelete }: { entry: JournalEntry; onDelete: () => void }) {
  const mood = MOODS.find((m) => m.id === entry.mood);
  return (
    <article className={`card ${entry.urgency === 'agora' ? 'danger' : entry.urgency === 'hoje' ? 'sun' : ''}`}>
      <div className="entry-head">
        <div>
          <strong>{formatDateLong(entry.date)}</strong>
          <span className="small muted"> · por {entry.author === 'mae' ? 'mãe' : 'parceria'}</span>
        </div>
        {mood && <span className="mood-emoji" title={mood.label} aria-label={`Humor: ${mood.label}`}>{mood.emoji}</span>}
      </div>
      {entry.symptoms.length > 0 && <p className="small" style={{ margin: '6px 0' }}>{entry.symptoms.map(labelOf).join(' · ')}</p>}
      {(entry.weightKg || entry.bloodPressure) && (
        <p className="small muted" style={{ margin: '0 0 6px' }}>
          {entry.weightKg && `⚖️ ${entry.weightKg.toLocaleString('pt-BR')} kg `}
          {entry.bloodPressure && `🩺 ${entry.bloodPressure.systolic}/${entry.bloodPressure.diastolic} mmHg`}
        </p>
      )}
      {entry.alarms.length > 0 && <p className="small" style={{ margin: '0 0 6px', fontWeight: 800 }}>Atenção: {entry.alarms.map(labelOf).join(', ')}</p>}
      {entry.notes && <p style={{ margin: '6px 0' }}>{entry.notes}</p>}
      <button className="btn ghost small" onClick={onDelete} aria-label={`Apagar registro de ${formatDateLong(entry.date)}`}>
        Apagar
      </button>
    </article>
  );
}
