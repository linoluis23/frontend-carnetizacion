// src/services/secure-storage.service.js
/*
const DB_NAME = 'CertificadoDB';
const STORE_NAME = 'claves_privadas';
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// src/services/secure-storage.service.js

/*export async function guardarClavePrivada(usuarioId, encryptedPrivateKey) {
    console.log('💾 [guardarClavePrivada] ID:', usuarioId);
  console.log('💾 [guardarClavePrivada] Clave COMPLETA:', encryptedPrivateKey);
  console.log('📏 Longitud de la clave:', encryptedPrivateKey.length);
  
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const data = { id: usuarioId.toString(), encryptedPrivateKey };
    console.log('💾 [guardarClavePrivada] Datos a guardar:', data);
    const request = store.put(data);
    request.onsuccess = () => {
      console.log('💾 [guardarClavePrivada] ✅ Clave guardada exitosamente');
      resolve();
    };
    request.onerror = (e) => {
      console.error('💾 [guardarClavePrivada] ❌ Error:', e);
      reject(tx.error);
    };
  });
}*//*
export async function guardarClavePrivada(usuarioId, privateKeyPem) {
  console.log('💾 [guardarClavePrivada] ID:', usuarioId);
  console.log('💾 [guardarClavePrivada] Clave COMPLETA:', encryptedPrivateKey);
  console.log('📏 Longitud de la clave:', encryptedPrivateKey.length);
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    // Guardar el PEM directamente (sin cifrar adicional, porque ya viene del .p12)
    // Podríamos cifrarlo con una contraseña, pero para simplificar lo guardamos en texto plano
    // (IndexedDB es local, pero para mayor seguridad podrías cifrar con AES)
    store.put({ id: usuarioId.toString(), encryptedPrivateKey: privateKeyPem });
        console.log('💾 [guardarClavePrivada] Datos a guardar:', data);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
/*
export async function obtenerClavePrivada(usuarioId) {
  console.log('🔑 [obtenerClavePrivada] Buscando clave para usuario:', usuarioId);
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const key = usuarioId.toString();
    console.log('🔑 [obtenerClavePrivada] Key a buscar:', key);
    const request = store.get(key);
    request.onsuccess = () => {
      const result = request.result?.encryptedPrivateKey || null;
      console.log('🔑 [obtenerClavePrivada] Clave encontrada?', result ? '✅ SÍ' : '❌ NO');
      if (result) {
        console.log('🔑 [obtenerClavePrivada] Primeros 100 chars:', result.substring(0, 100));
      }
      resolve(result);
    };
    request.onerror = (e) => {
      console.error('🔑 [obtenerClavePrivada] ❌ Error:', e);
      reject(tx.error);
    };
  });
}*/

// src/services/secure-storage.service.js
const DB_NAME = 'CertificadoDB';
const STORE_NAME = 'claves_privadas';
const DB_VERSION = 1;
export const importarClavePrivada = guardarClavePrivada;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function guardarClavePrivada(usuarioId, privateKeyPem) {
  if (!usuarioId || !privateKeyPem) {
    console.warn('⚠️ No se puede guardar: usuarioId o privateKeyPem vacío');
    return;
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({ id: usuarioId.toString(), encryptedPrivateKey: privateKeyPem });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function obtenerClavePrivada(usuarioId) {
  if (!usuarioId) return null;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(usuarioId.toString());
    request.onsuccess = () => resolve(request.result?.encryptedPrivateKey || null);
    request.onerror = () => reject(request.error);
  });
}

export async function eliminarClavePrivada(usuarioId) {
  if (!usuarioId) return;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete(usuarioId.toString());
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}