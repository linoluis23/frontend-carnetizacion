// src/pages/dashboard/solicitudes/FirmarSolicitudModal.jsx
/*import { useState, useRef, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { firmarTexto } from '../../../services/certificado.frontend.service';
import { obtenerClavePrivada, guardarClavePrivada } from '../../../services/secure-storage.service';
import { solicitudService } from '../../../services/solicitud.service';
import { useAuth } from '../../../hooks/useAuth';
import { useAutoridad } from '../../../hooks/useAutoridad';
import { parsePKCS12 } from '../../../services/pkcs12.service';

export function FirmarSolicitudModal({ isOpen, onClose, solicitud, tipoFirma, onSuccess }) {
  const { usuario } = useAuth();
  const { tieneCertificado } = useAutoridad();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modoFirma, setModoFirma] = useState('indexeddb');
  const [p12File, setP12File] = useState(null);
  const [p12Password, setP12Password] = useState('');
  const [guardarCertificado, setGuardarCertificado] = useState(true);
  const [tieneClaveGuardada, setTieneClaveGuardada] = useState(false); // ✅ NUEVO
  const fileInputRef = useRef(null);

  // Al abrir el modal, verificar si hay clave guardada
  useEffect(() => {
    if (isOpen) {
      const checkKey = async () => {
        const key = await obtenerClavePrivada(usuario.id);
        if (key) {
          setTieneClaveGuardada(true);
          setModoFirma('indexeddb');
        } else {
          setTieneClaveGuardada(false);
          setModoFirma('p12');
        }
      };
      checkKey();
    }
  }, [isOpen, usuario.id]);

  const handleFirmar = async () => {
    setLoading(true);
    setError('');
    try {
      let firmaHash;
      const documento = solicitud.documento_firma;
      if (!documento) {
        setError('La solicitud no tiene documento para firmar');
        return;
      }

      if (modoFirma === 'indexeddb') {
        // ✅ Verificar que la clave existe en IndexedDB
        if (!tieneClaveGuardada) {
          setError('No se encontró su clave privada guardada. Use la opción "Cargar .p12".');
          return;
        }
        if (!password) {
          setError('Ingrese la contraseña de su certificado');
          return;
        }
        const encryptedPrivateKey = await obtenerClavePrivada(usuario.id);
        if (!encryptedPrivateKey) {
          setError('No se encontró su clave privada. Use la opción "Cargar .p12".');
          return;
        }
        const documentoNormalizado = documento.replace(/\r\n/g, '\n');
        firmaHash = await firmarTexto(encryptedPrivateKey, password, documentoNormalizado);
        await solicitudService.firmar(solicitud.id, tipoFirma, firmaHash);
      } else if (modoFirma === 'p12') {
        if (!p12File) {
          setError('Seleccione un archivo .p12');
          return;
        }
        if (!p12Password) {
          setError('Ingrese la contraseña del archivo .p12');
          return;
        }
        const formData = new FormData();
        formData.append('p12File', p12File);
        formData.append('password', p12Password);
        formData.append('tipoFirma', tipoFirma);
        await solicitudService.firmarConP12(solicitud.id, formData);

        if (guardarCertificado) {
          try {
            const arrayBuffer = await p12File.arrayBuffer();
            const { privateKeyPem } = await parsePKCS12(arrayBuffer, p12Password);
            await guardarClavePrivada(usuario.id, privateKeyPem);
            setTieneClaveGuardada(true);
            console.log('✅ Clave privada guardada en IndexedDB para futuras firmas');
          } catch (saveError) {
            console.warn('No se pudo guardar la clave privada:', saveError);
          }
        }
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      const mensaje = error.response?.data?.mensaje || error.message || 'Error al firmar';
      if (mensaje.includes('La firma digital no es válida')) {
        setError('Contraseña incorrecta o certificado inválido. Verifique sus credenciales.');
      } else {
        setError(mensaje);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Firmar Solicitud" size="max-w-md">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Está a punto de firmar la solicitud de <strong>{solicitud?.nombres} {solicitud?.primer_apellido}</strong>.
          {solicitud?.documento_firma && (
            <span className="block text-xs text-gray-400 mt-1">
              Documento: {solicitud.documento_firma.length} caracteres
            </span>
          )}
        </p>

        <div className="flex space-x-2 border-b pb-2">
          <button
            onClick={() => setModoFirma('indexeddb')}
            className={`px-3 py-1 text-sm rounded ${
              modoFirma === 'indexeddb'
                ? 'bg-purple-100 text-purple-700 font-medium'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Usar mi certificado guardado
          </button>
          <button
            onClick={() => setModoFirma('p12')}
            className={`px-3 py-1 text-sm rounded ${
              modoFirma === 'p12'
                ? 'bg-purple-100 text-purple-700 font-medium'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Cargar certificado .p12
          </button>
        </div>

        {modoFirma === 'indexeddb' && (
          <>
            {!tieneClaveGuardada ? (
              <div className="text-amber-600 text-sm font-medium">
                ⚠️ No tiene un certificado guardado en su cuenta. Seleccione la opción "Cargar .p12".
              </div>
            ) : (
              <div className="text-green-600 text-sm font-medium">
                ✅ Certificado guardado disponible. Ingrese su contraseña.
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña del certificado</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                placeholder="Ingrese su contraseña"
                disabled={!tieneClaveGuardada} // ✅ Ahora usa tieneClaveGuardada
              />
            </div>
          </>
        )}

        {modoFirma === 'p12' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Archivo .p12</label>
              <input
                type="file"
                accept=".p12,.pfx"
                ref={fileInputRef}
                onChange={(e) => setP12File(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
              {p12File && (
                <p className="text-xs text-green-600 mt-1">✅ Archivo seleccionado: {p12File.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña del .p12</label>
              <input
                type="password"
                value={p12Password}
                onChange={(e) => setP12Password(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
                placeholder="Ingrese la contraseña del archivo"
              />
            </div>
            <div className="flex items-center mt-1">
              <input
                type="checkbox"
                id="guardarCertificado"
                checked={guardarCertificado}
                onChange={(e) => setGuardarCertificado(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="guardarCertificado" className="text-sm text-gray-600">
                Guardar certificado para futuras firmas
              </label>
            </div>
          </>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end space-x-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
          <button
            onClick={handleFirmar}
            disabled={loading}
            className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? 'Firmando...' : 'Firmar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}*/


// src/pages/dashboard/solicitudes/FirmarSolicitudModal.jsx
import { useState, useRef, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { obtenerClavePrivada, guardarClavePrivada } from '../../../services/secure-storage.service';
import { solicitudService } from '../../../services/solicitud.service';
import { useAuth } from '../../../hooks/useAuth';
import { useAutoridad } from '../../../hooks/useAutoridad';
import { parsePKCS12 } from '../../../services/pkcs12.service';
import { useToast } from '../../../hooks/useToast'; // si tienes un contexto de Toast


export function FirmarSolicitudModal({ isOpen, onClose, solicitud, tipoFirma, onSuccess, onError }) {
  const { usuario } = useAuth();
  const { tieneCertificado } = useAutoridad();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modoFirma, setModoFirma] = useState('indexeddb');
  const [p12File, setP12File] = useState(null);
  const [p12Password, setP12Password] = useState('');
  const [guardarCertificado, setGuardarCertificado] = useState(true);
  const [tieneClaveGuardada, setTieneClaveGuardada] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      const checkKey = async () => {
        const key = await obtenerClavePrivada(usuario.id);
        if (key) {
          setTieneClaveGuardada(true);
          setModoFirma('indexeddb');
        } else {
          setTieneClaveGuardada(false);
          setModoFirma('p12');
        }
      };
      checkKey();
    }
  }, [isOpen, usuario.id]);





/*
  const handleFirmar = async () => {
    setLoading(true);
    setError('');
    try {
      if (modoFirma === 'indexeddb') {
        // ✅ Usar clave guardada: enviar PEM al backend
        if (!tieneClaveGuardada) {
          setError('No se encontró su clave privada guardada.');
          return;
        }
        const privateKeyPem = (await obtenerClavePrivada(usuario.id))?.trim();
        console.log('📤 Enviando PEM al backend (primeros 200 chars):', privateKeyPem.substring(0, 200));
        console.log('📤 Longitud del PEM:', privateKeyPem.length);
        //response = await solicitudService.firmarConPem(solicitud.id, tipoFirma, privateKeyPem);

        await solicitudService.firmarConPem(solicitud.id, tipoFirma, privateKeyPem);
        if (!privateKeyPem) {
          setError('No se encontró su clave privada.');
          return;
        }
        // Enviar al backend para firmar
        await solicitudService.firmarConPem(solicitud.id, tipoFirma, privateKeyPem);
      } else if (modoFirma === 'p12') {
        // ✅ Usar .p12: enviar archivo al backend
        if (!p12File) {
          setError('Seleccione un archivo .p12');
          return;
        }
        if (!p12Password) {
          setError('Ingrese la contraseña del archivo .p12');
          return;
        }
        const formData = new FormData();
        formData.append('p12File', p12File);
        formData.append('password', p12Password);
        formData.append('tipoFirma', tipoFirma);
        await solicitudService.firmarConP12(solicitud.id, formData);

        if (guardarCertificado) {
          try {
            const arrayBuffer = await p12File.arrayBuffer();
            const { privateKeyPem } = await parsePKCS12(arrayBuffer, p12Password);
            await guardarClavePrivada(usuario.id, privateKeyPem.trim());
            setTieneClaveGuardada(true);
          } catch (saveError) {
            console.warn('No se pudo guardar la clave privada:', saveError);
          }
        }
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      const mensaje = error.response?.data?.mensaje || error.message || 'Error al firmar';
      if (mensaje.includes('La firma digital no es válida')) {
        setError('Contraseña incorrecta o certificado inválido.');
      } else {
        setError(mensaje);
      }
    } finally {
      setLoading(false);
    }
  };
*/


const handleFirmar = async () => {
  setLoading(true);
  setError('');
  try {
    let response; // Para almacenar la respuesta del backend

    if (modoFirma === 'indexeddb') {
      // ✅ Usar clave guardada: enviar PEM al backend
      if (!tieneClaveGuardada) {
        setError('No se encontró su clave privada guardada.');
        return;
      }
      const privateKeyPem = (await obtenerClavePrivada(usuario.id))?.trim();
      if (!privateKeyPem) {
        setError('No se encontró su clave privada.');
        return;
      }
      console.log('📤 Enviando PEM al backend (primeros 200 chars):', privateKeyPem.substring(0, 200));
      console.log('📤 Longitud del PEM:', privateKeyPem.length);
      
      // ✅ Llamar al backend y guardar la respuesta
      response = await solicitudService.firmarConPem(solicitud.id, tipoFirma, privateKeyPem);
      
    } else if (modoFirma === 'p12') {
      // ✅ Usar .p12: enviar archivo al backend
      if (!p12File) {
        setError('Seleccione un archivo .p12');
        return;
      }
      if (!p12Password) {
        setError('Ingrese la contraseña del archivo .p12');
        return;
      }
      const formData = new FormData();
      formData.append('p12File', p12File);
      formData.append('password', p12Password);
      formData.append('tipoFirma', tipoFirma);
      
      response = await solicitudService.firmarConP12(solicitud.id, formData);

      // Guardar el certificado si está marcado
      if (guardarCertificado) {
        try {
          const arrayBuffer = await p12File.arrayBuffer();
          const { privateKeyPem } = await parsePKCS12(arrayBuffer, p12Password);
          await guardarClavePrivada(usuario.id, privateKeyPem.trim());
          setTieneClaveGuardada(true);
        } catch (saveError) {
          console.warn('No se pudo guardar la clave privada:', saveError);
        }
      }
    }

    // ✅ Obtener el mensaje de éxito de la respuesta o usar uno por defecto
    const mensajeExito = response?.data?.mensaje || `Solicitud firmada correctamente por el nivel ${tipoFirma}.`;
    
    // ✅ Mostrar mensaje de éxito (usando el callback onSuccess o un Toast)
    if (onSuccess) {
      // Si onSuccess espera un mensaje, lo pasamos; si no, solo lo llamamos
      onSuccess(mensajeExito);
    } else {
      // Fallback: mostrar un alert (o puedes usar un Toast global)
      alert(mensajeExito);
    }
    
    // ✅ Cerrar el modal
    onClose();

  } catch (error) {
    /*// ✅ Manejar el error de forma clara EN MODAL 
    const mensajeError = error.response?.data?.mensaje || error.message || 'Error al firmar';
      if (onError) {
        onError(mensajeError);
      }       setError(mensajeError);

    // Si el mensaje incluye "ya fue firmada", dar un contexto más claro
    if (mensajeError.includes('ya fue firmada')) {
      setError(`⚠️ ${mensajeError}`);
    } else if (mensajeError.includes('La firma digital no es válida')) {
      setError('❌ Contraseña incorrecta o certificado inválido. Verifique sus credenciales.');
    } else {
      setError(`❌ ${mensajeError}`);
    }
  } finally {
    setLoading(false);
  }*/

    /* CIERRA MODAL DESPUES DE 3SEGUNDOS Y MUWESTAR MENSAJE */
    /*
    const mensaje = error.response?.data?.mensaje || error.message || 'Error al firmar';
    
    // ✅ Mostrar error en Toast (si está disponible)
    if (onError) {
      onError(mensaje);
    } else {
      setError(mensaje);
    }
    
    // ✅ Cerrar modal después de 1.5 segundos (para que el usuario vea el error)
    // O cerrarlo inmediatamente si prefieres
    setTimeout(() => {
      onClose();
    }, 1500);
    
    // ❌ No mantengas el error en el modal si ya se muestra en Toast
    // setError(mensaje); // Elimina esta línea para evitar duplicación
    
  } finally {
    setLoading(false);
  }


  */

  /* CIERRA MODAL INMEDIATAMENTES Y MUESTAR MENSAJE */
 const mensaje = error.response?.data?.mensaje || error.message || 'Error al firmar';
  if (onError) {
    onError(mensaje);
  }
  // ✅ Cerrar modal inmediatamente
  onClose();
}
};


  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Firmar Solicitud" size="max-w-md">
      {/* ... (UI similar a antes, con los dos modos) ... */}
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Está a punto de firmar la solicitud de <strong>{solicitud?.nombres} {solicitud?.primer_apellido}</strong>.
        </p>
        <div className="flex space-x-2 border-b pb-2">
          <button
            onClick={() => setModoFirma('indexeddb')}
            className={`px-3 py-1 text-sm rounded ${modoFirma === 'indexeddb' ? 'bg-purple-100 text-purple-700 font-medium' : 'bg-gray-100 text-gray-500'}`}
          >
            Usar mi certificado guardado
          </button>
          <button
            onClick={() => setModoFirma('p12')}
            className={`px-3 py-1 text-sm rounded ${modoFirma === 'p12' ? 'bg-purple-100 text-purple-700 font-medium' : 'bg-gray-100 text-gray-500'}`}
          >
            Cargar .p12
          </button>
        </div>

        {modoFirma === 'indexeddb' && (
          <>
            {!tieneClaveGuardada && (
              <div className="text-amber-600 text-sm font-medium">
                ⚠️ No tiene certificado guardado. Seleccione "Cargar .p12" para importar uno.
              </div>
            )}
            {tieneClaveGuardada && (
              <div className="text-green-600 text-sm font-medium">
                ✅ Certificado guardado. Solo necesita su contraseña.
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
                placeholder="Ingrese su contraseña (no se usa en este modo)"
                disabled
              />
              <p className="text-xs text-gray-400 mt-1">
                La contraseña no es necesaria cuando se usa el certificado guardado.
              </p>
            </div>
          </>
        )}

        {modoFirma === 'p12' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Archivo .p12</label>
              <input
                type="file"
                accept=".p12,.pfx"
                ref={fileInputRef}
                onChange={(e) => setP12File(e.target.files[0])}
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
              {p12File && <p className="text-xs text-green-600 mt-1">✅ Archivo seleccionado: {p12File.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña del .p12</label>
              <input
                type="password"
                value={p12Password}
                onChange={(e) => setP12Password(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
                placeholder="Ingrese la contraseña del archivo"
              />
            </div>
            <div className="flex items-center mt-1">
              <input
                type="checkbox"
                id="guardarCertificado"
                checked={guardarCertificado}
                onChange={(e) => setGuardarCertificado(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="guardarCertificado" className="text-sm text-gray-600">
                Guardar certificado para futuras firmas
              </label>
            </div>
          </>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end space-x-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
          <button
            onClick={handleFirmar}
            disabled={loading}
            className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? 'Firmando...' : 'Firmar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}