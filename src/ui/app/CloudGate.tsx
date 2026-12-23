import { useEffect, useState, type FormEvent } from 'react';
import type { Role } from '@/application/model';
import type { CloudSession, Membership } from '@/infrastructure/cloudSession';
import { FamilyIllustration } from '../components/Illustrations';

type Stage = 'checking' | 'login' | 'link';

export function CloudGate({ session, onReady }: { session: CloudSession; onReady: (m: Membership) => void }) {
  const [stage, setStage] = useState<Stage>('checking');
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();

  const resolveMembership = async () => {
    const m = await session.membership();
    if (m) onReady(m);
    else setStage('link');
  };

  useEffect(() => {
    void session.currentSession().then((s) => (s ? resolveMembership() : setStage('login')));
  }, []);

  const run = async (fn: () => Promise<void>) => {
    setError(undefined);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <div className="app" style={{ paddingTop: 24 }}>
      <FamilyIllustration />
      {stage === 'checking' && <p className="center muted">Abrindo o Gestando…</p>}
      {stage === 'login' && <LoginForm session={session} run={run} onLoggedIn={resolveMembership} setInfo={setInfo} />}
      {stage === 'link' && <LinkForm session={session} run={run} onLinked={resolveMembership} />}
      {info && <p className="card sage" role="status">{info}</p>}
      {error && <p className="card danger" role="alert">{error}</p>}
    </div>
  );
}

interface FormProps {
  session: CloudSession;
  run: (fn: () => Promise<void>) => Promise<void>;
}

function LoginForm({ session, run, onLoggedIn, setInfo }: FormProps & { onLoggedIn: () => Promise<void>; setInfo: (s: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (creating) {
        const { needsConfirmation } = await session.signUp(email, password);
        if (needsConfirmation) return setInfo('Enviamos um e-mail de confirmação. Depois de confirmar, é só entrar. 💌');
      } else {
        await session.signIn(email, password);
      }
      await onLoggedIn();
    });
  };

  return (
    <form className="card" onSubmit={submit}>
      <h1>{creating ? 'Criar conta' : 'Que bom ver vocês!'}</h1>
      <div className="field"><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      <div className="field"><label htmlFor="senha">Senha</label><input id="senha" type="password" autoComplete={creating ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
      <button className="btn block" type="submit">{creating ? 'Criar conta' : 'Entrar'}</button>
      <button className="btn ghost block" type="button" style={{ marginTop: 8 }} onClick={() => setCreating((c) => !c)}>
        {creating ? 'Já tenho conta' : 'Primeira vez? Criar conta'}
      </button>
    </form>
  );
}

function LinkForm({ session, run, onLinked }: FormProps & { onLinked: () => Promise<void> }) {
  const [role, setRole] = useState<Role>('mae');
  const [code, setCode] = useState('');
  return (
    <section className="card stack">
      <h1>Vamos conectar vocês</h1>
      <div className="chips" role="radiogroup" aria-label="Quem é você">
        <button className="chip" role="radio" aria-checked={role === 'mae'} aria-pressed={role === 'mae'} onClick={() => setRole('mae')}>🤰 Estou grávida</button>
        <button className="chip" role="radio" aria-checked={role === 'parceria'} aria-pressed={role === 'parceria'} onClick={() => setRole('parceria')}>🫶 Sou o pai ou a parceria</button>
      </div>
      <button className="btn block" onClick={() => void run(async () => { await session.createPregnancy(role); await onLinked(); })}>
        Começar uma nova gestação
      </button>
      <p className="center muted small">ou entre com o código que a outra pessoa enviou</p>
      <div className="row">
        <input aria-label="Código do convite" type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CÓDIGO" />
        <button className="btn ghost" style={{ flex: 'none' }} disabled={code.trim().length < 6} onClick={() => void run(async () => { await session.joinPregnancy(code, role); await onLinked(); })}>
          Entrar
        </button>
      </div>
    </section>
  );
}
