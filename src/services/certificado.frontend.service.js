// Convierte ArrayBuffer a Base64
function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Convierte Base64 a ArrayBuffer
function base64ToArrayBuffer(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Genera un par de llaves RSA-PSS de 2048 bits para firma.
 * @param {string} password - Contraseña para encriptar la clave privada
 * @returns {Promise<{publicKeyPem: string, encryptedPrivateKey: string}>}
 */
export async function generarParDeLlaves(password) {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSA-PSS',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true, // exportable
    ['sign', 'verify']
  );

  // Exportar clave pública en formato SPKI
  const publicKeyRaw = await crypto.subtle.exportKey('spki', keyPair.publicKey);
  const publicKeyPem = spkiToPem(publicKeyRaw);

  // Exportar clave privada en formato PKCS8
  const privateKeyRaw = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);

  // Encriptar clave privada con la contraseña
  const encryptedPrivateKey = await encryptPrivateKey(privateKeyRaw, password);

  return { publicKeyPem, encryptedPrivateKey };
}

function spkiToPem(buffer) {
  const base64 = arrayBufferToBase64(buffer);
  const pem = `-----BEGIN PUBLIC KEY-----\n${base64.match(/.{1,64}/g).join('\n')}\n-----END PUBLIC KEY-----`;
  return pem;
}

async function encryptPrivateKey(privateKeyBuffer, password) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']
  );
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const derivedKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    derivedKey,
    privateKeyBuffer
  );
  // Prepend salt + iv + data
  const encryptedArray = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
  encryptedArray.set(salt, 0);
  encryptedArray.set(iv, salt.length);
  encryptedArray.set(new Uint8Array(encrypted), salt.length + iv.length);
  return arrayBufferToBase64(encryptedArray);
}

async function decryptPrivateKey(encryptedBase64, password) {
  const enc = new TextEncoder();
  const encryptedData = base64ToArrayBuffer(encryptedBase64);
  const data = new Uint8Array(encryptedData);
  const salt = data.slice(0, 16);
  const iv = data.slice(16, 28);
  const ciphertext = data.slice(28);

  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']
  );
  const derivedKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    derivedKey,
    ciphertext
  );
  return decrypted; // ArrayBuffer
}

/**
 * Firma un texto con la clave privada desencriptada.
 * @param {string} encryptedPrivateKey - clave privada encriptada en base64
 * @param {string} password - contraseña para desencriptar
 * @param {string} texto - datos a firmar
 * @returns {Promise<string>} firma en base64
 */
export async function firmarTexto(encryptedPrivateKey, password, texto) {
  const privateKeyBuffer = await decryptPrivateKey(encryptedPrivateKey, password);
  const privateKey = await crypto.subtle.importKey(
    'pkcs8',
    privateKeyBuffer,
    { name: 'RSA-PSS', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const enc = new TextEncoder();
  const signature = await crypto.subtle.sign(
    { name: 'RSA-PSS', saltLength: 32 },
    privateKey,
    enc.encode(texto)
  );
  return arrayBufferToBase64(signature);
}