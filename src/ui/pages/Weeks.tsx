import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gestationalAgeOn, trimesterOf } from '@/domain/pregnancy/gestationalAge';
import { TRIMESTERS } from '@/content/care';
import { WEEKS, weekContent } from '@/content/weeks';
import { useData, useGestando } from '../app/context';
import { voice } from '../app/voice';
import { BabySize } from '../components/BabySize';

export function Weeks() {
  const { clock, role } = useGestando();
  const params = useParams();
  const { data: profile } = useData((a) => a.getProfile());
  const stripRef = useRef<HTMLDivElement>(null);

  const currentWeek = profile ? gestationalAgeOn(profile.lastPeriod, clock.today()).displayWeek : 1;
  const selected = Math.min(Math.max(Number(params.week) || currentWeek, 1), WEEKS.length);
  const week = weekContent(selected);
  const trimester = TRIMESTERS[trimesterOf(selected) - 1]!;

  useEffect(() => {
    stripRef.current?.querySelector('.selected')?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  }, [selected]);

  if (!profile) return null;
  const v = voice(role, profile);

  return (
    <>
      <h1>Semana a semana</h1>
      <div className="week-strip" ref={stripRef} aria-label="Escolher semana">
        {WEEKS.map((w) => (
          <Link
            key={w.week}
            to={`/semanas/${w.week}`}
            className={[w.week === selected && 'selected', w.week === currentWeek && 'current'].filter(Boolean).join(' ')}
            aria-current={w.week === selected ? 'page' : undefined}
            aria-label={`Semana ${w.week}${w.week === currentWeek ? ' (semana atual)' : ''}`}
          >
            {w.week}
          </Link>
        ))}
      </div>

      <section className="hero" aria-labelledby="titulo-semana">
        <div className="hero-grid">
          <div>
            <span className="week-badge">{trimester.title}</span>
            <h2 id="titulo-semana">Semana {selected}</h2>
            <p style={{ margin: 0 }}>
              Do tamanho de <strong>{week.fruit}</strong>
            </p>
          </div>
          <div className="fruit" aria-hidden>
            {week.emoji}
          </div>
        </div>
        <div className="stats" style={{ marginTop: 12 }}>
          <BabySize week={week} />
          {selected === currentWeek && <div className="stat"><strong>📍 Agora</strong>vocês estão aqui</div>}
        </div>
      </section>

      <section className="card">
        <h3>👶 O bebê</h3>
        <p>{week.baby}</p>
        <h3>🌸 {v.bodyHeading}</h3>
        <p>{week.body}</p>
        <h3>💡 Dica</h3>
        <p>{week.tip}</p>
        <h3>🫶 Para quem cuida junto</h3>
        <p style={{ margin: 0 }}>{week.partner}</p>
      </section>

      <section className="card soft">
        <h2>{trimester.title} · {trimester.weeks}</h2>
        <p>{trimester.summary}</p>
        <ul className="small">
          {trimester.focus.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="small muted" style={{ margin: 0 }}>💗 {trimester.emotional}</p>
      </section>

      <div className="week-nav">
        {selected > 1 ? (
          <Link className="btn ghost" to={`/semanas/${selected - 1}`}>
            ← Semana {selected - 1}
          </Link>
        ) : (
          <span />
        )}
        {selected < WEEKS.length && (
          <Link className="btn ghost" to={`/semanas/${selected + 1}`}>
            Semana {selected + 1} →
          </Link>
        )}
      </div>
    </>
  );
}
