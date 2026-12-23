import { documentStoreContract } from './documentStoreContract';
import { MemoryDocumentStore } from './memoryStore';
import { LocalStorageDocumentStore } from './localStorageStore';

documentStoreContract('memória', () => new MemoryDocumentStore());
documentStoreContract('localStorage', () => {
  localStorage.clear();
  return new LocalStorageDocumentStore('teste');
});
