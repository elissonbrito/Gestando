import { describe, expect, it, vi } from 'vitest';
import type { DocumentStore } from '@/application/ports';

/** Contrato que TODO adaptador de DocumentStore precisa cumprir. */
export function documentStoreContract(name: string, makeStore: () => DocumentStore) {
  describe(`Contrato DocumentStore: ${name}`, () => {
    it('guarda e recupera documentos', async () => {
      const store = makeStore();
      await store.put('profile', { motherName: 'Ana' });
      expect(await store.get('profile')).toEqual({ motherName: 'Ana' });
    });

    it('retorna undefined para chave inexistente', async () => {
      expect(await makeStore().get('nada')).toBeUndefined();
    });

    it('lista por prefixo', async () => {
      const store = makeStore();
      await store.put('journal:1', { id: '1' });
      await store.put('journal:2', { id: '2' });
      await store.put('appointment:1', { id: 'a' });
      const ids = (await store.list<{ id: string }>('journal:')).map((d) => d.id).sort();
      expect(ids).toEqual(['1', '2']);
    });

    it('remove documentos', async () => {
      const store = makeStore();
      await store.put('journal:1', { id: '1' });
      await store.remove('journal:1');
      expect(await store.get('journal:1')).toBeUndefined();
    });

    it('avisa os assinantes quando algo muda e permite cancelar a assinatura', async () => {
      const store = makeStore();
      const listener = vi.fn();
      const unsubscribe = store.subscribe(listener);
      await store.put('x', 1);
      expect(listener).toHaveBeenCalledTimes(1);
      unsubscribe();
      await store.put('x', 2);
      expect(listener).toHaveBeenCalledTimes(1);
    });

    it('devolve cópias: alterar o objeto lido não altera o guardado', async () => {
      const store = makeStore();
      await store.put('profile', { motherName: 'Ana' });
      const lido = (await store.get<{ motherName: string }>('profile'))!;
      lido.motherName = 'Outra';
      expect(await store.get('profile')).toEqual({ motherName: 'Ana' });
    });
  });
}
