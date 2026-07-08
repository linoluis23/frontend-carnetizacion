import { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';

export function InactivarAutoridadModal({ isOpen, onClose, onConfirm, autoridad }) {
  const [fechaFin, setFechaFin] = useState('');

  const handleConfirm = () => {
    onConfirm(fechaFin || null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Inactivar Autoridad" size="max-w-md">
      <div className="space-y-4">
        {autoridad && (
          <div className="text-sm text-gray-700">
            <p><strong>Persona:</strong> {autoridad.nombres} {autoridad.primer_apellido}</p>
            <p><strong>Cargo:</strong> {autoridad.cargo_descripcion}</p>
            <p><strong>Ámbito:</strong> {autoridad.com_descripcion || autoridad.reg_descripcion || autoridad.dep_descripcion}</p>
            <p><strong>Fecha Inicio:</strong> {autoridad.fecha_inicio}</p>
          </div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700">Fecha de Finalización (opcional, por defecto hoy)</label>
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
        </div>
        <div className="flex justify-end space-x-2 pt-2 border-t">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancelar</button>
          <button onClick={handleConfirm} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Inactivar</button>
        </div>
      </div>
    </Modal>
  );
}