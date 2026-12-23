import type { DocumentStore } from '@/application/ports';

const clone = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));

export class MemoryDocumentStore implements DocumentStore {
  private readonly docs = new Map<string, unknown>();
  private readonly listeners = new Set<() => void>();

  async get<T>(key: string) {
    return clone(this.docs.get(key) as T | undefined);
  }

  async put<T>(key: string, value: T) {
    this.docs.set(key, clone(value));
    this.notify();
  }

  async remove(key: string) {
    this.docs.delete(key);
    this.notify();
  }

  async list<T>(prefix: string) {
    return [...this.docs.entries()].filter(([k]) => k.startsWith(prefix)).map(([, v]) => clone(v as T));
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }
}
