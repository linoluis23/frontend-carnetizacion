import { useState } from 'react';
import { Modal } from '../../../components/ui/Modal'; // Ajusta la ruta
import { permisoService } from '../../../services/permiso.service';

export function CrearPermisoModal({ isOpen, onClose, onSuccess, setToast }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ codigo: '', nombre: '', descripcion: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await permisoService.crear(form);
      setToast({ mensaje: 'Permiso creado', tipo: 'success' });
      onSuccess();
      onClose();
      setForm({ codigo: '', nombre: '', descripcion: '' });
    } catch (error) {
      setToast({ mensaje: error?.response?.data?.mensaje || 'Error al crear', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Nuevo Permiso" isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        {/* campos igual que antes, pero sin useToast */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Código *</label>
            <input
              type="text"
              required
              value={form.codigo}
              onChange={(e) => setForm({ ...form, codigo: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre *</label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Descripción</label>
            <textarea
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              rows="3"
              className="mt-1 block w-full border border-gray-300 rounded-md p-2"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50">
            {loading ? 'Creando...' : 'Crear'}
          </button>
        </div>
      </form>
    </Modal>
  );
}