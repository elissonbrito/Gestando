import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Gestando } from '@/application/gestando';
import type { PregnancyProfile, Role } from '@/application/model';
import type { Clock } from '@/application/ports';
import { MemoryDocumentStore } from '@/infrastructure/memoryStore';
import { App } from '@/ui/App';
import { GestandoProvider } from '@/ui/app/context';

export class FixedClock implements Clock {
  constructor(public ms: number) {}
  static at(isoDate: string, hour = 10) {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new FixedClock(new Date(y!, m! - 1, d!, hour).getTime());
  }
  now() {
    return this.ms;
  }
  today() {
    const d = new Date(this.ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  advanceMinutes(min: number) {
    this.ms += min * 60_000;
  }
}

interface Options {
  today?: string;
  profile?: PregnancyProfile;
  role?: Role;
  route?: string;
}

let seq = 0;

export async function renderApp({ today = '2026-10-19', profile, role = 'mae', route = '/' }: Options = {}) {
  const store = new MemoryDocumentStore();
  const clock = FixedClock.at(today);
  const app = new Gestando(store, clock, () => `t-${++seq}`);
  if (profile) await app.saveProfile(profile);
  let currentRole = role;
  const user = userEvent.setup();
  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <GestandoProvider value={{ app, clock, role: currentRole, setRole: (r) => (currentRole = r) }}>
        <App />
      </GestandoProvider>
    </MemoryRouter>,
  );
  return { ...utils, app, clock, store, user };
}
