import type { IsoDate } from '@/domain/shared/localDate';

/**
 * Armazenamento de documentos JSON por chave, escopado a UMA gestação.
 * Implementações: memória (testes), localStorage (modo local) e Supabase (casal na nuvem).
 * Trocar de provedor = escrever um novo adaptador; nada acima desta porta muda.
 */
export interface DocumentStore {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  /** Lista os valores cujas chaves começam com `prefix`. */
  list<T>(prefix: string): Promise<T[]>;
  /** Notifica quando qualquer documento muda (inclusive por outro aparelho). */
  subscribe(listener: () => void): () => void;
}

export interface Clock {
  now(): number;
  today(): IsoDate;
}

export type IdGenerator = () => string;
