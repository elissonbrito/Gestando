import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import type { DocumentStore } from '@/application/ports';

const TABLE = 'gestando_docs';

/** Modo casal: documentos no Supabase, protegidos por RLS e sincronizados em tempo real. */
export class SupabaseDocumentStore implements DocumentStore {
  private readonly listeners = new Set<() => void>();
  private channel?: RealtimeChannel;

  constructor(
    private readonly client: SupabaseClient,
    private readonly pregnancyId: string,
  ) {}

  async get<T>(key: string) {
    const { data, error } = await this.client
      .from(TABLE)
      .select('value')
      .eq('pregnancy_id', this.pregnancyId)
      .eq('key', key)
      .maybeSingle();
    if (error) throw error;
    return (data?.value ?? undefined) as T | undefined;
  }

  async put<T>(key: string, value: T) {
    const { error } = await this.client
      .from(TABLE)
      .upsert({ pregnancy_id: this.pregnancyId, key, value }, { onConflict: 'pregnancy_id,key' });
    if (error) throw error;
    this.notify();
  }

  async remove(key: string) {
    const { error } = await this.client.from(TABLE).delete().eq('pregnancy_id', this.pregnancyId).eq('key', key);
    if (error) throw error;
    this.notify();
  }

  async list<T>(prefix: string) {
    const escaped = prefix.replace(/[\\%_]/g, (c) => `\\${c}`);
    const { data, error } = await this.client
      .from(TABLE)
      .select('value')
      .eq('pregnancy_id', this.pregnancyId)
      .like('key', `${escaped}%`);
    if (error) throw error;
    return (data ?? []).map((row) => row.value as T);
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    this.ensureRealtime();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.channel) {
        void this.client.removeChannel(this.channel);
        this.channel = undefined;
      }
    };
  }

  private ensureRealtime() {
    if (this.channel) return;
    this.channel = this.client
      .channel(`gestando-${this.pregnancyId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLE, filter: `pregnancy_id=eq.${this.pregnancyId}` },
        () => this.notify(),
      )
      .subscribe();
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }
}
