import { useRef } from 'react';
import { Modal } from './ui/Modal';

export function UsuarioFotoModal({ modalFoto, fotoPreview, onClose, onSubirFoto, onEliminarFoto }) {
  const fileInputRef = useRef(null);

  return (
    <Modal
      isOpen={!!modalFoto}
      onClose={onClose}
      title={`Foto de ${modalFoto?.usuario?.nombres} ${modalFoto?.usuario?.primer_apellido || ''}`}
    >
      <div className="text-center">
        {fotoPreview ? (
          <img src={fotoPreview} alt="Foto" className="mx-auto max-h-64 rounded shadow" />
        ) : (
          <div className="py-8 text-gray-400">No tiene foto asignada</div>
        )}
        <div className="mt-4 flex justify-center space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            {fotoPreview ? 'Cambiar' : 'Subir foto'}
          </button>
          {fotoPreview && (
            <button onClick={onEliminarFoto} className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700">
              Eliminar
            </button>
          )}
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={onSubirFoto}
          />
        </div>
      </div>
    </Modal>
  );
}