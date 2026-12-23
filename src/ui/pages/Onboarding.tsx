import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Role } from '@/application/model';
import {
  GestationalAgeError,
  gestationalAgeOn,
  lastPeriodFromDueDate,
  lastPeriodFromUltrasound,
} from '@/domain/pregnancy/gestationalAge';
import { formatDateBr, isValidIsoDate } from '@/domain/shared/localDate';
import { useGestando } from '../app/context';
import { FamilyIllustration } from '../components/Illustrations';

type Method = 'dum' | 'dpp' | 'us';

export function Onboarding() {
  const { app, clock, role, setRole } = useGestando();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [motherName, setMotherName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [babyName, setBabyName] = useState('');
  const [method, setMethod] = useState<Method>('dum');
  const [date, setDate] = useState('');
  const [usWeeks, setUsWeeks] = useState('');
  const [usDays, setUsDays] = useState('0');
  const [error, setError] = useState<string>();

  const lastPeriod = useMemo(() => {
    if (!isValidIsoDate(date)) return undefined;
    if (method === 'dum') return date;
    if (method === 'dpp') return lastPeriodFromDueDate(date);
    const w = Number(usWeeks);
    return Number.isFinite(w) && usWeeks !== '' ? lastPeriodFromUltrasound(date, w, Number(usDays) || 0) : undefined;
  }, [date, method, usWeeks, usDays]);

  const preview = useMemo(() => {
    if (!lastPeriod) return undefined;
    try {
      return { age: gestationalAgeOn(lastPeriod, clock.today()) };
    } catch (e) {
      return { error: e instanceof GestationalAgeError ? e.message : 'Confira a data.' };
    }
  }, [lastPeriod, clock]);

  const chooseRole = (r: Role) => {
    setRole(r);
    setStep(2);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!lastPeriod) return setError('Informe a data para calcularmos as semanas.');
    try {
      await app.saveProfile({ motherName, partnerName, babyName, lastPeriod });
      navigate('/', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (step === 1) {
    return (
      <section className="stack" aria-labelledby="boas-vindas">
        <FamilyIllustration />
        <h1 id="boas-vindas" className="center">
          Que alegria ter vocês aqui!
        </h1>
        <p className="center muted">
          O Gestando vai acompanhar essa jornada com carinho, semana a semana, para quem gesta e para quem cuida junto.
        </p>
        <p className="center" style={{ fontWeight: 800 }}>
          Quem está usando este aparelho?
        </p>
        <button className="btn block" onClick={() => chooseRole('mae')}>
          🤰 Eu estou grávida
        </button>
        <button className="btn block ghost" onClick={() => chooseRole('parceria')}>
          🫶 Sou o pai ou a parceria
        </button>
      </section>
    );
  }

  if (step === 2) {
    return (
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!motherName.trim()) return setError('Conte pra gente o nome de quem está gestando.');
          setError(undefined);
          setStep(3);
        }}
      >
        <h1>Vamos nos conhecer?</h1>
        <p className="muted">Usamos os nomes para conversar com vocês de um jeito mais pessoal.</p>
        <div className="field">
          <label htmlFor="mae">{role === 'mae' ? 'Seu nome' : 'Nome de quem está gestando'}</label>
          <input id="mae" type="text" value={motherName} onChange={(e) => setMotherName(e.target.value)} autoComplete="given-name" />
        </div>
        <div className="field">
          <label htmlFor="parceria">{role === 'mae' ? 'Nome do pai ou da parceria (opcional)' : 'Seu nome'}</label>
          <input id="parceria" type="text" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="bebe">Nome do bebê (se já escolheram)</label>
          <input id="bebe" type="text" value={babyName} onChange={(e) => setBabyName(e.target.value)} />
          <p className="hint">Pode deixar em branco e preencher quando decidirem. 💛</p>
        </div>
        {error && <p role="alert" className="card danger">{error}</p>}
        <button className="btn block" type="submit">
          Continuar
        </button>
      </form>
    );
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1>Em que semana vocês estão?</h1>
      <p className="muted">Escolha a informação que vocês têm em mãos. Dá para ajustar depois.</p>
      <div className="segmented" role="radiogroup" aria-label="Como calcular">
        {(
          [
            ['dum', 'Última menstruação'],
            ['dpp', 'Data provável do parto'],
            ['us', 'Ultrassom'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="chip"
            role="radio"
            aria-checked={method === id}
            aria-pressed={method === id}
            onClick={() => setMethod(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="data">
          {method === 'dum' && '1º dia da última menstruação'}
          {method === 'dpp' && 'Data provável do parto'}
          {method === 'us' && 'Data do ultrassom'}
        </label>
        <input id="data" type="date" value={date} onChange={(e) => setDate(e.target.value)} max={method === 'dpp' ? undefined : clock.today()} />
      </div>
      {method === 'us' && (
        <div className="row">
          <div className="field">
            <label htmlFor="us-semanas">Semanas no exame</label>
            <input id="us-semanas" type="number" min={4} max={42} inputMode="numeric" value={usWeeks} onChange={(e) => setUsWeeks(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="us-dias">e dias</label>
            <input id="us-dias" type="number" min={0} max={6} inputMode="numeric" value={usDays} onChange={(e) => setUsDays(e.target.value)} />
          </div>
        </div>
      )}
      {preview?.age && (
        <div className="card sage" aria-live="polite">
          <p className="eyebrow">Que lindo!</p>
          <h2>
            {preview.age.weeks} semanas e {preview.age.days} {preview.age.days === 1 ? 'dia' : 'dias'}
          </h2>
          <p className="small" style={{ margin: 0 }}>
            Data provável do parto: <strong>{formatDateBr(preview.age.dueDate)}</strong>
          </p>
        </div>
      )}
      {preview?.error && <p role="alert" className="card danger">{preview.error}</p>}
      {error && <p role="alert" className="card danger">{error}</p>}
      <button className="btn block" type="submit" disabled={!preview?.age}>
        Começar a acompanhar 💛
      </button>
      <button className="btn block ghost" type="button" onClick={() => setStep(2)}>
        Voltar
      </button>
    </form>
  );
}
