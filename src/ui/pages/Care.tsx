import { useState } from 'react';
import { applicableCare, buildOverview } from '@/application/overview';
import { RIGHTS, SAFETY, SOURCES, SUPPLEMENTS, WARNING_SIGNS } from '@/content/care';
import { useData, useGestando } from '../app/context';
import { CareItemRow } from '../components/CareItemRow';
import { CareHandsIllustration } from '../components/Illustrations';

const TABS = [
  ['agora', 'Para agora'],
  ['vacinas', 'Vacinas'],
  ['exames', 'Exames'],
  ['suplementos', 'Suplementos'],
  ['pode', 'Pode ou não pode?'],
  ['alerta', 'Sinais de alerta'],
  ['direitos', 'Direitos'],
] as const;
type Tab = (typeof TABS)[number][0];

const STATUS_LABEL = { pode: 'Pode', 'com-cuidado': 'Com cuidado', evite: 'Evite' } as const;

export function Care() {
  const { app, clock } = useGestando();
  const [tab, setTab] = useState<Tab>('agora');
  const { data } = useData(async (a) => ({ profile: await a.getProfile(), careDone: await a.getCareDone() }));
  if (!data?.profile) return null;
  const profile = data.profile;

  const ov = buildOverview({ profile, today: clock.today(), careDone: data.careDone, appointments: [] });
  const toggle = (id: string) => void app.toggleCareDone(id);
  const all = applicableCare(profile);
  const isDone = (id: string) => data.careDone.includes(id);

  return (
    <>
      <h1>Cuidados</h1>
      <p className="muted">Tudo o que a equipe de saúde recomenda para cada fase, explicado sem complicação.</p>

      <div className="segmented" role="tablist" aria-label="Tipos de cuidado">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} aria-pressed={tab === id} className="chip" onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {tab === 'agora' && (
        <>
          {ov.care.overdue.length > 0 && (
            <section className="card sun">
              <h2>⏰ Ficou para trás?</h2>
              <p className="small">Se já fez, é só marcar. Se não, converse com a equipe na próxima consulta, sem culpa.</p>
              <ul className="list">
                {ov.care.overdue.map((i) => (
                  <CareItemRow key={i.id} item={i} done={false} onToggle={toggle} />
                ))}
              </ul>
            </section>
          )}
          <section className="card">
            <h2>✨ Para esta fase</h2>
            {ov.care.now.length === 0 ? (
              <p className="muted">Tudo em dia por aqui. Que orgulho! 🌿</p>
            ) : (
              <ul className="list">
                {ov.care.now.map((i) => (
                  <CareItemRow key={i.id} item={i} done={false} onToggle={toggle} />
                ))}
              </ul>
            )}
          </section>
          {ov.care.upcoming.length > 0 && (
            <section className="card soft">
              <h2>🔭 Nas próximas semanas</h2>
              <ul className="list">
                {ov.care.upcoming.map((i) => (
                  <CareItemRow key={i.id} item={i} done={false} onToggle={toggle} />
                ))}
              </ul>
            </section>
          )}
          {ov.care.done.length > 0 && (
            <section className="card sage">
              <h2>🌿 Já cuidamos</h2>
              <ul className="list">
                {ov.care.done.map((i) => (
                  <CareItemRow key={i.id} item={i} done onToggle={toggle} />
                ))}
              </ul>
            </section>
          )}
          <label className="check card soft">
            <input
              type="checkbox"
              checked={profile.rhNegative === true}
              onChange={(e) => void app.saveProfile({ ...profile, rhNegative: e.target.checked })}
            />
            <span>Meu tipo sanguíneo é Rh negativo (mostra os cuidados específicos)</span>
          </label>
        </>
      )}

      {(tab === 'vacinas' || tab === 'exames') && (
        <section className="card">
          <ul className="list">
            {all
              .filter((i) => (tab === 'vacinas' ? i.kind === 'vacina' : i.kind === 'exame'))
              .map((i) => (
                <CareItemRow key={i.id} item={i} done={isDone(i.id)} onToggle={toggle} />
              ))}
          </ul>
          {tab === 'vacinas' && (
            <p className="small muted" style={{ margin: '8px 0 0' }}>
              Leve sua caderneta de vacinação à UBS. Vacinas na gestação protegem você e passam anticorpos para o bebê.
            </p>
          )}
        </section>
      )}

      {tab === 'suplementos' && (
        <section className="stack">
          {SUPPLEMENTS.map((s) => (
            <article key={s.id} className="card">
              <h2>💊 {s.title}</h2>
              <p><strong>{s.dose}</strong></p>
              <p className="small">{s.when}</p>
              <p className="small muted" style={{ margin: 0 }}>💡 {s.why}</p>
            </article>
          ))}
          <p className="small muted">Doses e início podem mudar conforme sua história. Siga a receita da sua equipe.</p>
        </section>
      )}

      {tab === 'pode' && (
        <section className="card">
          <ul className="list">
            {SAFETY.map((s) => (
              <li key={s.topic}>
                <span className={`tag ${s.status}`}>{STATUS_LABEL[s.status]}</span> <strong>{s.topic}</strong>
                <p className="small" style={{ margin: '4px 0 0' }}>{s.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'alerta' && (
        <>
          <section className="card danger">
            <h2>🚨 Procure atendimento imediatamente</h2>
            <ul>
              {WARNING_SIGNS.filter((w) => w.urgency === 'agora').map((w) => (
                <li key={w.id}>{w.label}</li>
              ))}
            </ul>
            <p style={{ margin: 0 }}><strong>Emergência: SAMU 192.</strong></p>
          </section>
          <section className="card sun">
            <h2>💛 Fale com a equipe no mesmo dia</h2>
            <ul style={{ marginBottom: 0 }}>
              {WARNING_SIGNS.filter((w) => w.urgency === 'hoje').map((w) => (
                <li key={w.id}>{w.label}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      {tab === 'direitos' && (
        <section className="card">
          <ul className="list">
            {RIGHTS.map((r) => (
              <li key={r.title}>
                <strong>{r.title}</strong>
                <p className="small" style={{ margin: '4px 0 0' }}>{r.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card soft center">
        <CareHandsIllustration />
        <p className="small muted">
          Conteúdo educativo baseado no Ministério da Saúde, PNI, FEBRASGO e OMS. Ele não substitui a sua equipe de pré-natal.
        </p>
        <details className="small" style={{ textAlign: 'left' }}>
          <summary>Fontes</summary>
          <ul>
            {SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </>
  );
}
