import { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { importarClavePrivada } from '../../../services/secure-storage.service';
import { useAuth } from '../../../hooks/useAuth';

export function ImportarClaveModal({ isOpen, onClose, onSuccess }) {
  const { usuario } = useAuth();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
    }
  };

  const handleImport = async () => {
    if (!file) {
      setError('Seleccione un archivo PEM');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const content = await file.text();
      await importarClavePrivada(usuario.id, content);
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Error al importar la clave');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Importar Clave Privada" size="max-w-md">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Seleccione el archivo <strong>.pem</strong> que contiene su clave privada.
          Este archivo debe haber sido generado por el administrador del sistema.
        </p>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Archivo PEM</label>
          <input
            type="file"
            accept=".pem,.key,.txt"
            onChange={handleFileChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 rounded p-3 text-sm text-green-700">
            ✅ Clave importada exitosamente
          </div>
        )}

        <div className="flex justify-end space-x-2 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
          >
            Cancelar
          </button>
          <button
            onClick={handleImport}
            disabled={loading || !file}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? 'Importando...' : 'Importar'}
          </button>
        </div>
      </div>
    </Modal>
  );
}