import { Link } from 'react-router-dom';
import { buildOverview } from '@/application/overview';
import { formatDateBr, formatDateLong } from '@/domain/shared/localDate';
import { useData, useGestando } from '../app/context';
import { greeting, voice } from '../app/voice';
import { CareItemRow } from '../components/CareItemRow';
import { BabySize } from '../components/BabySize';
import { UrgencyBanner } from '../components/UrgencyBanner';

export function Today() {
  const { app, clock, role } = useGestando();
  const { data } = useData(async (a) => {
    const [profile, careDone, appointments, journal] = await Promise.all([
      a.getProfile(),
      a.getCareDone(),
      a.listAppointments(),
      a.listJournal(),
    ]);
    return { profile, careDone, appointments, latest: journal[0] };
  });

  if (!data?.profile) return null;
  const today = clock.today();
  const ov = buildOverview({ profile: data.profile, today, careDone: data.careDone, appointments: data.appointments });
  const v = voice(role, data.profile);
  const { age, week } = ov;
  const pendingCare = [...ov.care.overdue, ...ov.care.now].slice(0, 3);
  const todaysAlert = data.latest?.date === today && data.latest.urgency !== 'nenhuma' ? data.latest : undefined;

  return (
    <>
      <p className="muted" style={{ margin: '0 0 8px', fontWeight: 700 }}>
        {greeting(new Date(clock.now()).getHours())}, {v.greetingName}! ☀️
      </p>

      {todaysAlert && <UrgencyBanner urgency={todaysAlert.urgency} />}

      <section className="hero" aria-labelledby="semana-atual">
        <div className="hero-grid">
          <div>
            <span className="week-badge">
              {age.trimester}º trimestre
            </span>
            <h1 id="semana-atual">
              {v.sheIs} com {age.weeks} semanas{age.days > 0 && ` e ${age.days} ${age.days === 1 ? 'dia' : 'dias'}`}
            </h1>
            <p style={{ margin: 0 }}>
              {ov.babyLabel === 'o bebê' ? 'O bebê' : ov.babyLabel} tem o tamanho de <strong>{week.fruit}</strong>
            </p>
          </div>
          <div className="fruit" aria-hidden>
            {week.emoji}
          </div>
        </div>
        <div className="progress" role="progressbar" aria-label="Progresso da gestação" aria-valuenow={Math.round(age.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${age.progress * 100}%` }} />
        </div>
        <div className="stats">
          <BabySize week={week} />
          <div className="stat">
            <strong>{age.daysUntilDue > 0 ? age.daysUntilDue : 0}</strong>
            {age.daysUntilDue > 0 ? 'dias para a DPP' : 'chegou a hora!'}
          </div>
          <div className="stat">
            <strong>{formatDateBr(age.dueDate)}</strong>
            data provável
          </div>
        </div>
      </section>

      <div className="card lavender">
        <p style={{ margin: 0, fontWeight: 700 }}>💌 {ov.dailyMessage}</p>
      </div>

      <section className="card" aria-labelledby="bebe-semana">
        <h2 id="bebe-semana" className="card-title">👶 {ov.babyLabel === 'o bebê' ? 'O bebê' : ov.babyLabel} nesta semana</h2>
        <p>{week.baby}</p>
        <h3>🌸 {v.bodyHeading}</h3>
        <p>{week.body}</p>
        <div className="card sun" style={{ marginBottom: 0 }}>
          <p style={{ margin: 0 }}>
            <strong>Dica da semana:</strong> {week.tip}
          </p>
        </div>
      </section>

      <section className={`card ${v.isMother ? 'soft' : 'sage'}`} aria-labelledby="parceria">
        <h2 id="parceria" className="card-title">
          🫶 {v.isMother ? `Para ${data.profile.partnerName ?? 'quem cuida junto'}` : 'Para você, que cuida junto'}
        </h2>
        <p style={{ margin: 0 }}>{week.partner}</p>
      </section>

      {pendingCare.length > 0 && (
        <section className="card" aria-labelledby="cuidados-agora">
          <h2 id="cuidados-agora" className="card-title">🩺 Cuidados para agora</h2>
          <ul className="list">
            {pendingCare.map((item) => (
              <CareItemRow
                key={item.id}
                item={item}
                done={false}
                onToggle={(id) => void app.toggleCareDone(id)}
                note={ov.care.overdue.includes(item) ? 'Já passou da janela ideal: converse com a equipe' : undefined}
              />
            ))}
          </ul>
          <Link to="/cuidados" className="btn ghost block small" style={{ marginTop: 8 }}>
            Ver todos os cuidados
          </Link>
        </section>
      )}

      <section className="card soft" aria-labelledby="proxima-consulta">
        <h2 id="proxima-consulta" className="card-title">📅 Próxima consulta</h2>
        {ov.nextAppointment ? (
          <p style={{ margin: 0 }}>
            <strong>{ov.nextAppointment.title}</strong> em {formatDateLong(ov.nextAppointment.date)}
            {ov.nextAppointment.time && ` às ${ov.nextAppointment.time}`}
            {ov.nextAppointment.place && ` · ${ov.nextAppointment.place}`}
          </p>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Nenhuma consulta marcada. <Link to="/consultas">Agendar agora</Link>
          </p>
        )}
      </section>

      <div className="grid-2">
        <Link to="/diario" className="tile">
          <span className="tile-emoji">📔</span>Como {v.isMother ? 'você está' : 'ela está'} hoje?
          <small>Registrar sintomas e humor</small>
        </Link>
        {age.weeks >= 28 ? (
          <Link to="/movimentos" className="tile">
            <span className="tile-emoji">👣</span>Contar movimentos
            <small>10 em até 2 horas</small>
          </Link>
        ) : (
          <Link to={`/semanas/${age.displayWeek + 1}`} className="tile">
            <span className="tile-emoji">🔭</span>Espiar a próxima semana
            <small>O que vem por aí</small>
          </Link>
        )}
        {age.weeks >= 34 && (
          <Link to="/contracoes" className="tile">
            <span className="tile-emoji">⏱️</span>Contrações
            <small>Cronometrar e entender</small>
          </Link>
        )}
        {age.weeks >= 28 && (
          <Link to="/listas/mala" className="tile">
            <span className="tile-emoji">🧳</span>Mala da maternidade
            <small>Lista pronta</small>
          </Link>
        )}
      </div>
    </>
  );
}
