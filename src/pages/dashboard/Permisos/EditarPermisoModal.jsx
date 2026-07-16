import { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { permisoService } from '../../../services/permiso.service';

export function EditarPermisoModal({ isOpen, onClose, onSuccess, permiso, setToast }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ codigo: '', nombre: '', descripcion: '', estado: 'ACT' });

  useEffect(() => {
    if (permiso) {
      setForm({
        codigo: permiso.codigo,
        nombre: permiso.nombre,
        descripcion: permiso.descripcion || '',
        estado: permiso.estado || 'ACT',
      });
    }
  }, [permiso]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await permisoService.actualizar(permiso.id, form);
      setToast({ mensaje: 'Permiso actualizado', tipo: 'success' });
      onSuccess();
      onClose();
    } catch (error) {
      setToast({ mensaje: error?.response?.data?.mensaje || 'Error al actualizar', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Editar Permiso" isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Código *</label>
            <input type="text" required value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre *</label>
            <input type="text" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Descripción</label>
            <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} rows="3" className="mt-1 block w-full border border-gray-300 rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Estado</label>
            <select value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} className="mt-1 block w-full border border-gray-300 rounded-md p-2">
              <option value="ACT">Activo</option>
              <option value="INA">Inactivo</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Cancelar</button>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50">
            {loading ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}