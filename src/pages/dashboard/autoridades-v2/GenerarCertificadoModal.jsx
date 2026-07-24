// src/pages/dashboard/autoridades/GenerarCertificadoModal.jsx
import { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { autoridadService } from '../../../services/autoridad.service';
import { generarCertificadoYp12, base64ToBlob } from '../../../services/certificado.frontend.service';
import { guardarClavePrivada } from '../../../services/secure-storage.service';

export function GenerarCertificadoModal({ isOpen, onClose, autoridad, onSuccess }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ Limpiar contraseñas cuando se cierra el modal
  useEffect(() => {
    if (!isOpen) {
      setPassword('');
      setConfirmPassword('');
      setLoading(false);
    }
  }, [isOpen]);

  const handleGenerate = async () => {
    if (!password || password.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (password !== confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      const nombreCompleto = `${autoridad.nombres} ${autoridad.primer_apellido}`.trim();
      const { p12Base64, publicKeyPem, privateKeyPem } = await generarCertificadoYp12(nombreCompleto, password);

      // Obtener el usuario real de la autoridad
      const { data: usuarioData } = await autoridadService.obtenerUsuarioDeAutoridad(autoridad.id);
      const usuarioId = usuarioData.datos.id;

      // Guardar clave privada
      await guardarClavePrivada(usuarioId, privateKeyPem);

      // Descargar .p12
      const blob = base64ToBlob(p12Base64);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificado_autoridad_${autoridad.id}.p12`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Enviar clave pública al backend
      await autoridadService.generarCertificado(autoridad.id, publicKeyPem);

      alert('Certificado generado y descargado exitosamente');
      
      // ✅ Limpiar contraseñas después de generar exitosamente
      setPassword('');
      setConfirmPassword('');
      
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error:', error);
      alert('Error: ' + (error.response?.data?.mensaje || error.message));
    } finally {
      setLoading(false);
    }
  };

  // ✅ También limpiar al cerrar manualmente
  const handleClose = () => {
    setPassword('');
    setConfirmPassword('');
    setLoading(false);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Generar Certificado Digital" size="max-w-md">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Se generará un certificado X.509 con clave RSA 2048 bits para la autoridad{' '}
          <strong>{autoridad?.nombres} {autoridad?.primer_apellido}</strong>.
          <br />
          El archivo <strong>.p12</strong> contiene la clave privada y el certificado, protegido por la contraseña que ingrese.
          <br />
          <span className="text-red-600">⚠️ Esta contraseña la debe conocer solo la autoridad.</span>
          <br />
          <span className="text-xs text-gray-500">⏳ La generación puede tomar unos segundos, por favor espere.</span>
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contraseña (mínimo 6 caracteres)</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Confirmar contraseña</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            disabled={loading}
          />
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <button onClick={handleClose} className="px-4 py-2 bg-gray-200 rounded" disabled={loading}>Cancelar</button>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generando...
              </span>
            ) : (
              'Generar y Descargar'
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}