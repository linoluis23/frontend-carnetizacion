import { Modal } from './ui/Modal';

export function UsuarioRolModal({ isOpen, usuario, rolesDisponibles, rolSeleccionado, onRolChange, onCancel, onActivar }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={`Activar rol para ${usuario?.nombres}`}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Rol</label>
          <select
            value={rolSeleccionado}
            onChange={e => onRolChange(e.target.value)}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-2 px-3 border"
          >
            <option value="">Seleccionar rol</option>
            {rolesDisponibles.map(rol => (
              <option key={rol.id} value={rol.id}>{rol.nombre}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end space-x-2">
          <button onClick={onCancel} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
          <button onClick={onActivar} className="px-4 py-2 bg-emerald-600 text-white rounded">Activar</button>
        </div>
      </div>
    </Modal>
  );
}