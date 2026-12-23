import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Gestando } from '@/application/gestando';
import type { Role } from '@/application/model';
import type { DocumentStore } from '@/application/ports';
import { CloudSession, type CloudConfig, type Membership } from '@/infrastructure/cloudSession';
import { LocalStorageDocumentStore } from '@/infrastructure/localStorageStore';
import { SupabaseDocumentStore } from '@/infrastructure/supabaseStore';
import { GestandoProvider, type CloudInfo } from './context';
import { CloudGate } from './CloudGate';
import { newId, systemClock } from './systemClock';

const ROLE_KEY = 'gestando:viewer';

function readRole(): Role {
  try {
    return localStorage.getItem(ROLE_KEY) === 'parceria' ? 'parceria' : 'mae';
  } catch {
    return 'mae';
  }
}

function AppWithStore({ store, role, setRole, cloud, children }: { store: DocumentStore; role: Role; setRole: (r: Role) => void; cloud?: CloudInfo; children: ReactNode }) {
  const app = useMemo(() => new Gestando(store, systemClock, newId), [store]);
  return <GestandoProvider value={{ app, clock: systemClock, role, setRole, cloud }}>{children}</GestandoProvider>;
}

/** Modo local: tudo no aparelho. */
export function LocalBootstrap({ children, store }: { children: ReactNode; store?: DocumentStore }) {
  const [role, setRoleState] = useState<Role>(readRole);
  const localStore = useMemo(() => store ?? new LocalStorageDocumentStore(), [store]);
  const setRole = (r: Role) => {
    setRoleState(r);
    try {
      localStorage.setItem(ROLE_KEY, r);
    } catch {
      /* armazenamento indisponível: segue só na memória */
    }
  };
  return <AppWithStore store={localStore} role={role} setRole={setRole} children={children} />;
}

/** Modo casal: login + gestação compartilhada no Supabase. */
export function CloudBootstrap({ config, children }: { config: CloudConfig; children: ReactNode }) {
  const session = useMemo(() => new CloudSession(config), [config]);
  const [membership, setMembership] = useState<Membership>();
  const store = useMemo(() => (membership ? new SupabaseDocumentStore(session.client, membership.pregnancyId) : undefined), [membership, session]);

  useEffect(() => session.onAuthChange((s) => !s && setMembership(undefined)), [session]);

  if (!membership || !store) return <CloudGate session={session} onReady={setMembership} />;
  return (
    <AppWithStore
      store={store}
      role={membership.role}
      setRole={() => undefined}
      cloud={{ inviteCode: membership.inviteCode, signOut: () => session.signOut() }}
      children={children}
    />
  );
}
