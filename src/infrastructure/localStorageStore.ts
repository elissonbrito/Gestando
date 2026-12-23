import type { DocumentStore } from '@/application/ports';

/** Modo local: tudo fica neste aparelho (localStorage). */
export class LocalStorageDocumentStore implements DocumentStore {
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly namespace = 'gestando',
    private readonly storage: Storage = window.localStorage,
  ) {
    window.addEventListener('storage', (e) => {
      if (e.key?.startsWith(this.prefix)) this.notify();
    });
  }

  private get prefix() {
    return `${this.namespace}:doc:`;
  }

  async get<T>(key: string) {
    const raw = this.storage.getItem(this.prefix + key);
    return raw === null ? undefined : (JSON.parse(raw) as T);
  }

  async put<T>(key: string, value: T) {
    this.storage.setItem(this.prefix + key, JSON.stringify(value));
    this.notify();
  }

  async remove(key: string) {
    this.storage.removeItem(this.prefix + key);
    this.notify();
  }

  async list<T>(prefix: string) {
    const result: T[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const k = this.storage.key(i);
      if (k?.startsWith(this.prefix + prefix)) result.push(JSON.parse(this.storage.getItem(k)!) as T);
    }
    return result;
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }
}
