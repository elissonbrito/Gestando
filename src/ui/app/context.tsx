import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Gestando } from '@/application/gestando';
import type { Role } from '@/application/model';
import type { Clock } from '@/application/ports';

export interface CloudInfo {
  inviteCode: string;
  signOut: () => Promise<void>;
}

export interface GestandoContextValue {
  app: Gestando;
  clock: Clock;
  role: Role;
  setRole: (role: Role) => void;
  cloud?: CloudInfo;
}

const GestandoContext = createContext<GestandoContextValue | null>(null);

export function GestandoProvider({ value, children }: { value: GestandoContextValue; children: ReactNode }) {
  return <GestandoContext.Provider value={value}>{children}</GestandoContext.Provider>;
}

export function useGestando(): GestandoContextValue {
  const ctx = useContext(GestandoContext);
  if (!ctx) throw new Error('useGestando precisa estar dentro de <GestandoProvider>');
  return ctx;
}

/**
 * Carrega dados dos casos de uso e recarrega sozinho quando qualquer documento
 * muda, inclusive quando a outra pessoa do casal altera algo em outro aparelho.
 */
export function useData<T>(loader: (app: Gestando) => Promise<T>): { data: T | undefined; loading: boolean; error?: Error } {
  const { app } = useGestando();
  const loaderRef = useRef(loader);
  loaderRef.current = loader;
  const [state, setState] = useState<{ data: T | undefined; loading: boolean; error?: Error }>({
    data: undefined,
    loading: true,
  });

  const load = useCallback(() => {
    loaderRef
      .current(app)
      .then((data) => setState({ data, loading: false }))
      .catch((error: Error) => setState((s) => ({ ...s, loading: false, error })));
  }, [app]);

  useEffect(() => {
    load();
    return app.subscribe(load);
  }, [app, load]);

  return state;
}

/** Atualiza a cada `ms` milissegundos (cronômetros). */
export function useTicker(ms: number, active = true) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms, active]);
}
