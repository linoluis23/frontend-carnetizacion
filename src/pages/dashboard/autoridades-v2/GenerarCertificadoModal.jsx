import { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { generarParDeLlaves } from '../../../services/certificado.frontend.service';
import { guardarClavePrivada } from '../../../services/secure-storage.service';
import { autoridadService } from '../../../services/autoridad.service'; // asume que tienes un método para enviar certificado
import { useAuth } from '../../../hooks/useAuth';

export function GenerarCertificadoModal({ isOpen, onClose, autoridad }) {
  const { usuario } = useAuth();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!password) return alert('Ingrese una contraseña');
    setLoading(true);
    try {
      // 1. Generar par de llaves en el navegador
      const { publicKeyPem, encryptedPrivateKey } = await generarParDeLlaves(password);

      // 2. Guardar clave privada encriptada localmente (IndexedDB)
      await guardarClavePrivada(usuario.id, encryptedPrivateKey);

      // 3. Enviar clave pública al backend
      await autoridadService.generarCertificado(autoridad.id, publicKeyPem); // POST /autoridades/:id/certificado

      alert('Certificado generado correctamente');
      onClose();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.mensaje || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generar Certificado Digital">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Se generará un par de llaves RSA para la autoridad. La clave privada quedará protegida con la contraseña que ingrese a continuación.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700">Contraseña para proteger clave privada</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
          <button onClick={handleGenerate} disabled={loading} className="px-4 py-2 bg-emerald-600 text-white rounded">
            {loading ? 'Generando...' : 'Generar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}