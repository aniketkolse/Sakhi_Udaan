import type { EncryptedVaultEnvelope } from '../../shared/types';

const DB_NAME = 'sakhi_udaan_e2ee_vaults_v2';
const STORE_NAME = 'encrypted_vaults';
const DB_VERSION = 1;

interface StoredVaultRecord extends EncryptedVaultEnvelope {
  userId: string;
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'userId' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveEncryptedVaultToIdb(
  userId: string,
  envelope: EncryptedVaultEnvelope
): Promise<boolean> {
  const db = await openVaultDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: StoredVaultRecord = {
        userId,
        encryptedPayload: envelope.encryptedPayload,
        iv: envelope.iv,
        schemaVersion: '2.0',
        updatedAtISO: envelope.updatedAtISO,
      };
      store.put(record);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function loadEncryptedVaultFromIdb(
  userId: string
): Promise<EncryptedVaultEnvelope | null> {
  const db = await openVaultDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(userId);
      req.onsuccess = () => {
        const res = req.result as StoredVaultRecord | undefined;
        db.close();
        if (!res || !res.encryptedPayload || !res.iv) {
          resolve(null);
          return;
        }
        resolve({
          encryptedPayload: res.encryptedPayload,
          iv: res.iv,
          schemaVersion: '2.0',
          updatedAtISO: res.updatedAtISO,
        });
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function deleteEncryptedVaultFromIdb(userId: string): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(userId);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
