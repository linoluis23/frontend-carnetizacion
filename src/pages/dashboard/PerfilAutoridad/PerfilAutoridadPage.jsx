import { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { autoridadService } from '../../../services/autoridad.service';
import { generarParDeLlaves } from '../../../services/certificado.frontend.service';
import { guardarClavePrivada, obtenerClavePrivada } from '../../../services/secure-storage.service';

export function PerfilAutoridadPage() {
  const { usuario } = useAuth();
  const [autoridad, setAutoridad] = useState(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [tieneClave, setTieneClave] = useState(false);

  // Verificar si ya existe clave privada guardada localmente
  useEffect(() => {
    const verificarClave = async () => {
      try {
        const clave = await obtenerClavePrivada(usuario.id);
        setTieneClave(!!clave);
      } catch (error) {
        setTieneClave(false);
      }
    };
    verificarClave();
  }, [usuario]);

  // Cargar autoridad asociada al usuario
  useEffect(() => {
    const fetchAutoridad = async () => {
      try {
        const { data } = await autoridadService.obtenerAutoridadDeUsuario(usuario.id);
        setAutoridad(data.datos);
      } catch (error) {
        console.error('No se encontró autoridad', error);
      }
    };
    fetchAutoridad();
  }, [usuario]);

  const handleGenerarCertificado = async () => {
    if (!password) return setMessage('Ingrese una contraseña');
    setLoading(true);
    setMessage('');
    try {
      const { publicKeyPem, encryptedPrivateKey } = await generarParDeLlaves(password);
      // Guardar clave privada encriptada localmente
      await guardarClavePrivada(usuario.id, encryptedPrivateKey);
      // Enviar clave pública al servidor
      await autoridadService.generarCertificado(autoridad.id, publicKeyPem);
      setTieneClave(true);
      setMessage('✅ Certificado generado exitosamente. Su clave privada está protegida en este dispositivo.');
    } catch (error) {
      setMessage('❌ Error: ' + (error.response?.data?.mensaje || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDescargarClave = async () => {
    try {
      const encryptedKey = await obtenerClavePrivada(usuario.id);
      if (!encryptedKey) {
        setMessage('No se encontró clave privada para descargar.');
        return;
      }
      const blob = new Blob([encryptedKey], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'clave_privada_encriptada.key';
      a.click();
      URL.revokeObjectURL(url);
      setMessage('✅ Archivo de clave privada encriptada descargado.');
    } catch (error) {
      setMessage('❌ Error al descargar la clave: ' + error.message);
    }
  };

  if (!autoridad) return <div className="p-6">Cargando autoridad...</div>;

  return (
    <div className="max-w-lg mx-auto p-6 bg-white rounded shadow mt-10">
      <h2 className="text-2xl font-bold mb-4">Mi Certificado Digital</h2>
      <p className="text-sm text-gray-600 mb-4">
        Como autoridad activa, puede generar su certificado digital para firmar solicitudes de carnetización.
        La clave privada quedará almacenada de forma segura en este navegador y protegida con su contraseña.
      </p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Contraseña para proteger su clave privada</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
        </div>
        <button
          onClick={handleGenerarCertificado}
          disabled={loading}
          className="w-full bg-emerald-600 text-white py-2 px-4 rounded hover:bg-emerald-700"
        >
          {loading ? 'Generando...' : 'Generar Certificado'}
        </button>

        {tieneClave && (
          <button
            onClick={handleDescargarClave}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
          >
            Descargar clave privada (encriptada)
          </button>
        )}

        {message && (
          <div className={`mt-4 p-2 rounded text-sm ${message.startsWith('✅') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}