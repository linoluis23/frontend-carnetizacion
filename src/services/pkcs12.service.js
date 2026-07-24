// src/services/pkcs12.service.js
import forge from 'node-forge';

export function parsePKCS12(p12Buffer, password) {
  return new Promise((resolve, reject) => {
    try {
      const uint8Array = new Uint8Array(p12Buffer);
      let binaryString = '';
      for (let i = 0; i < uint8Array.length; i++) {
        binaryString += String.fromCharCode(uint8Array[i]);
      }
      const forgeBuffer = forge.util.createBuffer(binaryString);
      const p12Asn1 = forge.asn1.fromDer(forgeBuffer);
      const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, false, password);

      let privateKey = null;
      const keyBags = p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag });
      if (keyBags[forge.pki.oids.pkcs8ShroudedKeyBag]?.length > 0) {
        privateKey = keyBags[forge.pki.oids.pkcs8ShroudedKeyBag][0].key;
      }
      if (!privateKey) {
        const plainKeyBags = p12.getBags({ bagType: forge.pki.oids.keyBag });
        if (plainKeyBags[forge.pki.oids.keyBag]?.length > 0) {
          privateKey = plainKeyBags[forge.pki.oids.keyBag][0].key;
        }
      }
      if (!privateKey) {
        throw new Error('No se encontró clave privada en el archivo .p12');
      }

      // ✅ Convertir a PKCS#8 (para ser compatible con crypto.subtle)
      const privateKeyAsn1 = forge.pki.privateKeyToAsn1(privateKey);
      const privateKeyDer = forge.asn1.toDer(privateKeyAsn1).getBytes();
      const privateKeyPkcs8Pem = `-----BEGIN PRIVATE KEY-----\n${forge.util.encode64(privateKeyDer)}\n-----END PRIVATE KEY-----`;

      resolve({ privateKeyPem: privateKeyPkcs8Pem });
    } catch (error) {
      reject(error);
    }
  });
}