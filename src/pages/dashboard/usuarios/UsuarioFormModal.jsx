import { useRef } from 'react';
import { Modal } from './ui/Modal';

export function UsuarioFormModal({ modalAccion, formData, fotoPreviewUrl, onClose, onSubmit, onFileChange, onQuitarFoto, onFieldChange }) {
  const fotoInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  const handleFileInput = (e) => {
    onFileChange(e);
    // Si se selecciona archivo pero luego se cancela, el input se limpia en el padre
  };

  return (
    <Modal
      isOpen={modalAccion && (modalAccion.tipo === 'crear' || modalAccion.tipo === 'editar')}
      onClose={onClose}
      title={modalAccion?.tipo === 'crear' ? 'Nuevo Usuario' : 'Editar Usuario'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombres</label>
            <input
              required
              value={formData?.nombres || ''}
              onChange={e => onFieldChange('nombres', e.target.value.toUpperCase())}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-2 px-3 border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Primer Apellido</label>
            <input
              required
              value={formData?.primer_apellido || ''}
              onChange={e => onFieldChange('primer_apellido', e.target.value.toUpperCase())}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-2 px-3 border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Segundo Apellido</label>
            <input
              value={formData?.segundo_apellido || ''}
              onChange={e => onFieldChange('segundo_apellido', e.target.value.toUpperCase())}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-2 px-3 border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Documento de Identidad</label>
            <input
            type="text"
            required
            minLength={5}
            maxLength={10}
               value={formData?.documento_identidad || ''}
              onChange={e => onFieldChange('documento_identidad', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required={modalAccion?.tipo !== 'editar'}
              value={formData?.email || ''}
              disabled={modalAccion?.tipo === 'editar'}
              onChange={e => onFieldChange('email', e.target.value)}
              className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-2 px-3 border disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
            />
          </div>
          {modalAccion?.tipo === 'crear' && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Contraseña</label>
              <input
                type="password"
                required
                minLength={8}
                value={formData?.password || ''}
                onChange={e => onFieldChange('password', e.target.value)}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-2 px-3 border"
              />
            </div>
          )}
          <div className={modalAccion?.tipo === 'crear' ? '' : 'md:col-span-2'}>
            <label className="block text-sm font-medium text-gray-700">Foto de perfil</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileInput}
              ref={fotoInputRef}
              className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
            />
            {fotoPreviewUrl && (
              <div className="mt-2 flex items-center">
                <img src={fotoPreviewUrl} alt="Vista previa" className="h-24 w-24 object-cover rounded border" />
                <button type="button" onClick={onQuitarFoto} className="ml-2 text-xs text-red-600 hover:underline">
                  Quitar foto
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end space-x-2 pt-2 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">Guardar</button>
        </div>
      </form>
    </Modal>
  );
}