import { useRef, useState, type FormEvent } from 'react';
import type { Backup } from '@/application/gestando';
import type { PregnancyProfile } from '@/application/model';
import { useData, useGestando } from '../app/context';

export function Settings() {
  const { app, role, setRole, cloud } = useGestando();
  const { data: profile } = useData((a) => a.getProfile());
  const [message, setMessage] = useState<string>();
  const fileRef = useRef<HTMLInputElement>(null);
  if (!profile) return null;

  const exportData = async () => {
    const backup = await app.exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: `gestando-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (file: File) => {
    try {
      await app.importBackup(JSON.parse(await file.text()) as Backup);
      setMessage('Dados restaurados com sucesso. 💚');
    } catch (e) {
      setMessage((e as Error).message);
    }
  };

  return (
    <>
      <h1>Ajustes</h1>
      <ProfileForm profile={profile} onSave={async (p) => { await app.saveProfile(p); setMessage('Perfil atualizado. 💚'); }} />
      {message && <p className="card sage" role="status">{message}</p>}

      <section className="card">
        <h2>Quem usa este aparelho</h2>
        <div className="chips">
          <button className="chip" aria-pressed={role === 'mae'} onClick={() => setRole('mae')} disabled={!!cloud}>🤰 Mãe</button>
          <button className="chip" aria-pressed={role === 'parceria'} onClick={() => setRole('parceria')} disabled={!!cloud}>🫶 Pai ou parceria</button>
        </div>
        <p className="hint">Muda a forma como o Gestando conversa com você.</p>
      </section>

      <section className="card">
        <h2>Compartilhar com o casal</h2>
        {cloud ? (
          <>
            <p>Envie este código para a outra pessoa entrar na mesma gestação:</p>
            <p style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '0.15em' }}>{cloud.inviteCode}</p>
            <button className="btn ghost small" onClick={() => void cloud.signOut()}>Sair da conta</button>
          </>
        ) : (
          <p className="small muted" style={{ margin: 0 }}>
            Modo local: os dados ficam só neste aparelho. Para mãe e pai usarem juntos em celulares diferentes, configure a nuvem
            (veja o README, seção "Modo casal").
          </p>
        )}
      </section>

      <section className="card">
        <h2>Seus dados</h2>
        <p className="small">Os dados são de vocês. Guarde uma cópia de segurança ou leve para outro aparelho.</p>
        <div className="row">
          <button className="btn ghost small" onClick={() => void exportData()}>⬇️ Baixar cópia</button>
          <button className="btn ghost small" onClick={() => fileRef.current?.click()}>⬆️ Restaurar</button>
        </div>
        <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && void importData(e.target.files[0])} />
      </section>
    </>
  );
}

function ProfileForm({ profile, onSave }: { profile: PregnancyProfile; onSave: (p: PregnancyProfile) => Promise<void> }) {
  const [form, setForm] = useState(profile);
  const [error, setError] = useState<string>();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError(undefined);
      await onSave(form);
    } catch (err) {
      setError((err as Error).message);
    }
  };
  const set = (k: keyof PregnancyProfile) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form className="card" onSubmit={submit}>
      <h2>Perfil</h2>
      <div className="field"><label htmlFor="s-mae">Quem está gestando</label><input id="s-mae" type="text" value={form.motherName} onChange={set('motherName')} /></div>
      <div className="field"><label htmlFor="s-par">Pai ou parceria</label><input id="s-par" type="text" value={form.partnerName ?? ''} onChange={set('partnerName')} /></div>
      <div className="field"><label htmlFor="s-bebe">Nome do bebê</label><input id="s-bebe" type="text" value={form.babyName ?? ''} onChange={set('babyName')} /></div>
      <div className="field">
        <label htmlFor="s-dum">Data da última menstruação</label>
        <input id="s-dum" type="date" value={form.lastPeriod} onChange={set('lastPeriod')} />
        <p className="hint">Se o ultrassom corrigiu a data, ajuste aqui para as semanas ficarem certinhas.</p>
      </div>
      {error && <p role="alert" className="card danger">{error}</p>}
      <button className="btn block" type="submit">Salvar perfil</button>
    </form>
  );
}
