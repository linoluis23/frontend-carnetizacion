/*// src/services/certificado.frontend.service.js
import forge from 'node-forge';

/**
 * Genera un par de llaves RSA 4096, un certificado X.509 autofirmado
 * y lo empaqueta en un archivo PKCS#12 (.p12) protegido por contraseña.
 * @param {string} nombre - Nombre completo de la autoridad (CN)
 * @param {string} password - Contraseña para proteger el .p12
 * @returns {Promise<{p12Base64: string, publicKeyPem: string, privateKeyPem: string}>}
 */
/*
export async function generarCertificadoYp12(nombre, password) {
  return new Promise((resolve, reject) => {
    try {
      const keyPair = forge.pki.rsa.generateKeyPair({ bits: 4096 });
      const privateKeyPem = forge.pki.privateKeyToPem(keyPair.privateKey);
      const publicKeyPem = forge.pki.publicKeyToPem(keyPair.publicKey);

      const cert = forge.pki.createCertificate();
      cert.publicKey = keyPair.publicKey;
      cert.serialNumber = Date.now().toString();

      // ✅ Usar addField en lugar de setFields
      cert.subject.addField({
        name: 'commonName',
        value: nombre,
        type: 'commonName'
      });
      cert.subject.addField({
        name: 'countryName',
        value: 'BO',
        type: 'countryName'
      });
      cert.subject.addField({
        name: 'stateOrProvinceName',
        value: 'La Paz',
        type: 'stateOrProvinceName'
      });
      cert.subject.addField({
        name: 'localityName',
        value: 'La Paz',
        type: 'localityName'
      });
      cert.subject.addField({
        name: 'organizationName',
        value: 'ADEPCOCA',
        type: 'organizationName'
      });
      cert.subject.addField({
        name: 'organizationalUnitName',
        value: 'Autoridades',
        type: 'organizationalUnitName'
      });

      // Autofirmado
      cert.issuer = cert.subject;

      // Vigencia: 1 año
      const now = new Date();
      cert.validity.notBefore = now;
      const expiracion = new Date();
      expiracion.setFullYear(expiracion.getFullYear() + 1);
      cert.validity.notAfter = expiracion;

      // Firmar el certificado
      cert.sign(keyPair.privateKey, forge.md.sha256.create());

      // Crear .p12
      const p12Asn1 = forge.pkcs12.toPkcs12Asn1(
        keyPair.privateKey,
        [cert],
        password,
        {
          algorithm: 'aes256',
          friendlyName: nombre,
        }
      );
      const p12Der = forge.asn1.toDer(p12Asn1).getBytes();
      const p12Base64 = forge.util.encode64(p12Der);

      resolve({
        p12Base64,
        publicKeyPem,
        privateKeyPem,
      });
    } catch (error) {
      reject(error);
    }
  });
}
/**
 * Convierte base64 a Blob para descargar .p12
 */

/*
export function base64ToBlob(base64, mimeType = 'application/x-pkcs12') {
  const binary = forge.util.decode64(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

*/
/*
export async function generarParDeLlaves(password) {
  const keyPair = forge.pki.rsa.generateKeyPair({ bits: 2048 });
  const privateKeyPem = forge.pki.privateKeyToPem(keyPair.privateKey);
  const publicKeyPem = forge.pki.publicKeyToPem(keyPair.publicKey);
  // Simulamos encriptación con password (puedes usar PBKDF2 si quieres)
  const encryptedPrivateKey = forge.util.encode64(privateKeyPem);
  return { publicKeyPem, encryptedPrivateKey };
}
/*
export async function firmarTexto(encryptedPrivateKey, password, texto) {
  console.log('🔍 [firmarTexto] Iniciando firma en frontend');
  console.log('📄 Longitud del texto:', texto.length);
  console.log('📄 SHA-256 del texto:', await calcularSHA256(texto));

  // Desencriptar la clave
  const privateKeyPem = forge.util.decode64(encryptedPrivateKey);
  const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);

  // Crear hash SHA-256
  const md = forge.md.sha256.create();
  md.update(texto, 'utf8');
  const hash = md.digest();

  // Firmar con RSA-PSS (salt length 32)
  const signature = privateKey.sign(hash, {
    rsa: {
      padding: forge.pss.create({
        md: forge.md.sha256.create(),
        saltLength: 32,
      }),
    },
  });

  const firmaHash = forge.util.encode64(signature);
  console.log('✅ Firma generada en frontend (longitud):', firmaHash.length);
  console.log('🔑 Hash (primeros 100 chars):', firmaHash.substring(0, 100));
  return firmaHash;
}
*/
/*
function pemToArrayBuffer(pem) {
  const pemHeader = '-----BEGIN PRIVATE KEY-----';
  const pemFooter = '-----END PRIVATE KEY-----';
  let content = pem;
  if (pem.includes(pemHeader)) {
    content = pem.substring(pem.indexOf(pemHeader) + pemHeader.length);
  }
  if (content.includes(pemFooter)) {
    content = content.substring(0, content.indexOf(pemFooter));
  }
  const base64 = content.replace(/\s/g, '');
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}


export async function firmarTexto(privateKeyPem, password, texto) {
  try {
    console.log('🔍 [firmarTexto] Iniciando firma con crypto.subtle');
    console.log('📄 Longitud del texto:', texto.length);

    // 1. Convertir PEM a ArrayBuffer
    const privateKeyBuffer = pemToArrayBuffer(privateKeyPem);

    // 2. Importar clave privada a crypto.subtle
    const privateKey = await window.crypto.subtle.importKey(
      'pkcs8',
      privateKeyBuffer,
      { name: 'RSA-PSS', hash: 'SHA-256' },
      false,
      ['sign']
    );
    console.log('✅ Clave importada correctamente');

    // 3. Firmar el texto
    const encoder = new TextEncoder();
    const data = encoder.encode(texto);
    const signature = await window.crypto.subtle.sign(
      { name: 'RSA-PSS', saltLength: 32 },
      privateKey,
      data
    );
    console.log('✅ Firma generada, tamaño:', signature.byteLength);

    // 4. Convertir a base64
    const bytes = new Uint8Array(signature);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  } catch (error) {
    console.error('❌ Error en firmarTexto:', error);
    // Fallback: intentar con forge si crypto.subtle falla
    console.log('🔄 Intentando con forge como fallback...');
    try {
      const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
      const md = forge.md.sha256.create();
      md.update(texto, 'utf8');
      const hash = md.digest();
      const pss = forge.pss.create({
        md: forge.md.sha256.create(),
        saltLength: 32,
      });
      const signature = privateKey.sign(hash, {
        rsa: {
          padding: pss,
        },
      });
      return forge.util.encode64(signature);
    } catch (forgeError) {
      console.error('❌ Fallo también con forge:', forgeError);
      throw new Error('No se pudo firmar el documento. Verifique que la clave privada sea válida.');
    }
  }


// Función auxiliar para calcular SHA-256 en frontend
async function calcularSHA256(texto) {
  const encoder = new TextEncoder();
  const data = encoder.encode(texto);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
/**
 * Solicita al usuario que seleccione un certificado instalado en el sistema
 * y firma un texto con su clave privada.
 * @param {string} texto - Documento a firmar (XML)
 * @returns {Promise<{firmaHash: string, certificado: X509Certificate}>}
 */

/*
export async function firmarConCertificadoInstalado(texto) {
  try {
    // 1. Solicitar al navegador que muestre el selector de certificados
    const credencial = await navigator.credentials.get({
      publicKey: {
        challenge: new TextEncoder().encode(texto),
        rpId: window.location.hostname,
        timeout: 60000, // 60 segundos
        userVerification: 'required',
        attestation: 'none',
      },
    });
    // Nota: WebAuthn no es adecuado para firma de documentos, solo autenticación.
    // Usaremos la API "crypto.subtle" con el certificado seleccionado de otra forma.
  } catch (error) {
    console.error('Error al seleccionar certificado:', error);
    throw new Error('No se pudo seleccionar el certificado. Asegúrate de tener uno instalado.');
  }
}

/**
 * Alternativa: Usar la API 'crypto.subtle' con un certificado X.509 importado.
 * Para usar con certificado instalado, necesitamos usar la API 'msCrypto' o 'crypto.subtle'
 * con el certificado extraído del almacén (no es trivial en el navegador).
 * La opción más simple es pedir al usuario que cargue manualmente el .p12.
 */
// Función auxiliar
/*
function btoa(str) {
  return Buffer.from(str, 'binary').toString('base64');
}*/


// src/services/certificado.frontend.service.js
import forge from 'node-forge';

/**
 * Convierte un PEM (con encabezados) a ArrayBuffer (PKCS#8)
 */
function pemToArrayBuffer(pem) {
  // Eliminar encabezados, pies, espacios y saltos de línea
  const clean = pem
    .replace(/-----BEGIN [\w\s]+ PRIVATE KEY-----/g, '')
    .replace(/-----END [\w\s]+ PRIVATE KEY-----/g, '')
    .replace(/\s/g, '');
  
  // Decodificar Base64 a binary
  const binary = atob(clean);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

/**
 * Genera un certificado X.509 y lo empaqueta en PKCS#12 (.p12)
 */
export async function generarCertificadoYp12(nombre, password) {
  return new Promise((resolve, reject) => {
    try {
      //const keyPair = forge.pki.rsa.generateKeyPair({ bits: 4096 });
      const keyPair = forge.pki.rsa.generateKeyPair({ bits: 2048 });
      const privateKeyPem = forge.pki.privateKeyToPem(keyPair.privateKey);
      const publicKeyPem = forge.pki.publicKeyToPem(keyPair.publicKey);

      const cert = forge.pki.createCertificate();
      cert.publicKey = keyPair.publicKey;
      cert.serialNumber = Date.now().toString();

      cert.subject.addField({ name: 'commonName', value: nombre, type: 'commonName' });
      cert.subject.addField({ name: 'countryName', value: 'BO', type: 'countryName' });
      cert.subject.addField({ name: 'stateOrProvinceName', value: 'La Paz', type: 'stateOrProvinceName' });
      cert.subject.addField({ name: 'localityName', value: 'La Paz', type: 'localityName' });
      cert.subject.addField({ name: 'organizationName', value: 'ADEPCOCA', type: 'organizationName' });
      cert.subject.addField({ name: 'organizationalUnitName', value: 'Autoridades', type: 'organizationalUnitName' });

      cert.issuer = cert.subject;
      const now = new Date();
      cert.validity.notBefore = now;
      const expiracion = new Date();
      expiracion.setFullYear(expiracion.getFullYear() + 1);
      cert.validity.notAfter = expiracion;
      cert.sign(keyPair.privateKey, forge.md.sha256.create());

      const p12Asn1 = forge.pkcs12.toPkcs12Asn1(
        keyPair.privateKey,
        [cert],
        password,
        { algorithm: 'aes256', friendlyName: nombre }
      );
      const p12Der = forge.asn1.toDer(p12Asn1).getBytes();
      const p12Base64 = forge.util.encode64(p12Der);

      resolve({ p12Base64, publicKeyPem, privateKeyPem });
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Convierte base64 a Blob para descargar .p12
 */
export function base64ToBlob(base64, mimeType = 'application/x-pkcs12') {
  const binary = forge.util.decode64(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

/**
 * Genera par de llaves RSA 2048 (compatibilidad)
 */
export async function generarParDeLlaves(password) {
  const keyPair = forge.pki.rsa.generateKeyPair({ bits: 2048 });
  const privateKeyPem = forge.pki.privateKeyToPem(keyPair.privateKey);
  const publicKeyPem = forge.pki.publicKeyToPem(keyPair.publicKey);
  const encryptedPrivateKey = forge.util.encode64(privateKeyPem);
  return { publicKeyPem, encryptedPrivateKey };
}

/**
 * Firma un texto usando Web Crypto API (crypto.subtle)
 * @param {string} privateKeyPem - Clave privada en formato PEM (PKCS#8)
 * @param {string} password - Contraseña (no se usa, se mantiene por compatibilidad)
 * @param {string} texto - Documento a firmar
 * @returns {Promise<string>} - Firma en base64
 */

export async function firmarTexto(privateKeyPem, password, texto) {
  try {
    console.log('🔍 [firmarTexto] Iniciando firma con crypto.subtle');
    console.log('📄 Longitud del texto:', texto.length);
    console.log('📄 PEM (primeros 200 chars):', privateKeyPem.substring(0, 200));

    // 1. Limpiar y convertir el PEM a Base64 usando forge (más robusto)
    let pemContent = privateKeyPem.trim();
    
    // Si el PEM tiene encabezados, extraer solo el contenido Base64
    let base64Content = pemContent;
    if (pemContent.includes('BEGIN PRIVATE KEY')) {
      // Extraer solo el Base64 entre los encabezados
      const header = '-----BEGIN PRIVATE KEY-----';
      const footer = '-----END PRIVATE KEY-----';
      const start = pemContent.indexOf(header) + header.length;
      const end = pemContent.indexOf(footer);
      base64Content = pemContent.substring(start, end).replace(/\s/g, '');
    } else if (pemContent.includes('BEGIN RSA PRIVATE KEY')) {
      // Si es RSA PRIVATE KEY, convertirlo a PKCS#8
      console.log('🔄 Convirtiendo RSA PRIVATE KEY a PKCS#8...');
      const rsaPrivateKey = forge.pki.privateKeyFromPem(pemContent);
      const pkcs8Der = forge.pki.privateKeyToAsn1(rsaPrivateKey);
      const pkcs8Buffer = forge.asn1.toDer(pkcs8Der).getBytes();
      base64Content = forge.util.encode64(pkcs8Buffer);
    } else if (pemContent.includes('ENCRYPTED PRIVATE KEY')) {
      // Si está encriptada, intentar con forge con la contraseña
      console.log('🔐 Clave encriptada detectada, intentando desencriptar...');
      try {
        const privateKey = forge.pki.privateKeyFromPem(pemContent, password);
        const pkcs8Der = forge.pki.privateKeyToAsn1(privateKey);
        const pkcs8Buffer = forge.asn1.toDer(pkcs8Der).getBytes();
        base64Content = forge.util.encode64(pkcs8Buffer);
        console.log('✅ Clave desencriptada correctamente');
      } catch (decryptError) {
        throw new Error('Contraseña incorrecta o clave encriptada no compatible');
      }
    } else {
      // Si no tiene encabezados, asumimos que es Base64 puro
      base64Content = pemContent.replace(/\s/g, '');
    }

    console.log('📄 Base64 extraído (primeros 100 chars):', base64Content.substring(0, 100));
    console.log('📄 Longitud del Base64:', base64Content.length);

    // 2. Decodificar Base64 a ArrayBuffer
    const binaryString = forge.util.decode64(base64Content);
    const buffer = new ArrayBuffer(binaryString.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    console.log('✅ ArrayBuffer creado, tamaño:', buffer.byteLength);

    // 3. Importar clave privada a crypto.subtle
    console.log('🔑 Importando clave a crypto.subtle...');
    const privateKey = await window.crypto.subtle.importKey(
      'pkcs8',
      buffer,
      { name: 'RSA-PSS', hash: 'SHA-256' },
      false,
      ['sign']
    );
    console.log('✅ Clave importada correctamente');

    // 4. Firmar el texto
    console.log('✍️ Firmando documento...');
    const encoder = new TextEncoder();
    const data = encoder.encode(texto);
    const signature = await window.crypto.subtle.sign(
      { name: 'RSA-PSS', saltLength: 32 },
      privateKey,
      data
    );
    console.log('✅ Firma generada, tamaño:', signature.byteLength);

    // 5. Convertir a base64
    const bytesSig = new Uint8Array(signature);
    let binarySig = '';
    for (let i = 0; i < bytesSig.length; i++) {
      binarySig += String.fromCharCode(bytesSig[i]);
    }
    return btoa(binarySig);
  } catch (error) {
    console.error('❌ Error en firmarTexto:', error);
    throw new Error('No se pudo firmar el documento: ' + error.message);
  }
}