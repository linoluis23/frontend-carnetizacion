const DB_NAME = 'AutoridadDB';
const STORE_NAME = 'claves';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'usuarioId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = (e) => reject(e.target.error);
  });
}

export async function guardarClavePrivada(usuarioId, encryptedPrivateKey) {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  await store.put({ usuarioId, encryptedPrivateKey });
}

export async function obtenerClavePrivada(usuarioId) {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  const request = store.get(usuarioId);
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result?.encryptedPrivateKey || null);
    request.onerror = (e) => reject(e.target.error);
  });
}