import { Modal } from '../../../components/ui/Modal';

export function RoleFormModal({ modalForm, formData, onClose, onSubmit, onFieldChange }) {
  return (
    <Modal
      isOpen={!!modalForm}
      onClose={onClose}
      title={modalForm?.tipo === 'crear' ? 'Nuevo Rol' : 'Editar Rol'}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input
            type="text"
            required
            value={formData.nombre}
            onChange={(e) => onFieldChange('nombre', e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Descripción</label>
          <input
            type="text"
            value={formData.descripcion}
            onChange={(e) => onFieldChange('descripcion', e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
        </div>
        <div className="flex justify-end space-x-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">Guardar</button>
        </div>
      </form>
    </Modal>
  );
}