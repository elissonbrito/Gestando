import { useState, type FormEvent } from 'react';
import type { Appointment } from '@/application/model';
import { recommendedVisitIntervalDays, suggestNextVisit } from '@/domain/care/prenatalVisits';
import { gestationalAgeOn } from '@/domain/pregnancy/gestationalAge';
import { daysBetween, formatDateBr, formatDateLong } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';

const EMPTY = { date: '', time: '', title: 'Consulta de pré-natal', place: '', questions: '' };

export function Appointments() {
  const { app, clock } = useGestando();
  const { data } = useData(async (a) => ({ list: await a.listAppointments(), profile: await a.getProfile() }));
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string>();
  if (!data?.profile) return null;

  const today = clock.today();
  const age = gestationalAgeOn(data.profile.lastPeriod, today);
  const past = data.list.filter((a) => daysBetween(a.date, today) > 0);
  const future = data.list.filter((a) => daysBetween(a.date, today) <= 0);
  const suggestion = suggestNextVisit({ lastVisit: past.at(-1)?.date, completedWeeks: age.weeks, today });
  const interval = recommendedVisitIntervalDays(age.weeks);

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await app.saveAppointment({ ...form, id: editingId });
    setForm(EMPTY);
    setEditingId(undefined);
  };
  const edit = (a: Appointment) => {
    setEditingId(a.id);
    setForm({ date: a.date, time: a.time ?? '', title: a.title, place: a.place ?? '', questions: a.questions ?? '' });
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <h1>Consultas e exames</h1>
      <div className="card lavender small">
        Com {age.weeks} semanas, o recomendado é uma consulta a cada{' '}
        <strong>{interval === 30 ? 'mês' : interval === 15 ? '15 dias' : 'semana'}</strong>.
        {future.length === 0 && <> Sugestão de próxima data: <strong>{formatDateBr(suggestion)}</strong>.</>}
      </div>

      <form className="card" onSubmit={submit} aria-label={editingId ? 'Editar consulta' : 'Nova consulta'}>
        <h2>{editingId ? 'Editar' : 'Agendar'}</h2>
        <div className="field">
          <label htmlFor="titulo">O quê?</label>
          <input id="titulo" type="text" value={form.title} onChange={set('title')} />
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="dia">Dia</label>
            <input id="dia" type="date" required value={form.date} onChange={set('date')} />
          </div>
          <div className="field">
            <label htmlFor="hora">Hora</label>
            <input id="hora" type="time" value={form.time} onChange={set('time')} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="local">Onde?</label>
          <input id="local" type="text" value={form.place} onChange={set('place')} />
        </div>
        <div className="field">
          <label htmlFor="duvidas">Dúvidas para levar</label>
          <textarea id="duvidas" value={form.questions} onChange={set('questions')} placeholder="Anotem juntos o que querem perguntar 💬" />
        </div>
        <button className="btn block" type="submit">{editingId ? 'Salvar alterações' : 'Agendar'}</button>
      </form>

      {future.length > 0 && <AppointmentList title="Próximas" items={future} onEdit={edit} onRemove={(id) => void app.removeAppointment(id)} />}
      {past.length > 0 && <AppointmentList title="Já realizadas" items={[...past].reverse()} onEdit={edit} onRemove={(id) => void app.removeAppointment(id)} />}
    </>
  );
}

function AppointmentList({ title, items, onEdit, onRemove }: { title: string; items: Appointment[]; onEdit: (a: Appointment) => void; onRemove: (id: string) => void }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <ul className="list">
        {items.map((a) => (
          <li key={a.id}>
            <strong>{a.title}</strong>
            <div className="small muted">
              {formatDateLong(a.date)}
              {a.time && ` · ${a.time}`}
              {a.place && ` · ${a.place}`}
            </div>
            {a.questions && <p className="small" style={{ margin: '4px 0' }}>💬 {a.questions}</p>}
            <div className="row" style={{ marginTop: 6, flex: 'none' }}>
              <button className="btn ghost small" onClick={() => onEdit(a)}>Editar</button>
              <button className="btn ghost small" onClick={() => onRemove(a.id)}>Remover</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
