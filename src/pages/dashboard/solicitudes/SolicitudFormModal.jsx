import { useState, useEffect, useCallback } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { personaService } from '../../../services/persona.service';

export function SolicitudFormModal({
  isOpen,
  onClose,
  formData,
  setFormData,
  fotoFile,
  setFotoFile,
  fotoPreview,
  setFotoPreview,
  onSubmit,
}) {
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [personas, setPersonas] = useState([]);
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const [personaSeleccionada, setPersonaSeleccionada] = useState(null);

  // Buscar personas usando listar con el parámetro q (busca en cod_socio, cod_persona, documento, nombres, etc.)
  const buscarPersonas = useCallback(async (termino) => {
    if (termino.length < 2) {
      setPersonas([]);
      return;
    }
    try {
      // Usamos listar con q temporalmente; cuando la caché de Vite reconozca el método buscar, cámbialo
      const { data } = await personaService.listar({ q: termino });
      setPersonas(data.datos || []);
    } catch (error) {
      console.error('Error en búsqueda:', error);
      setPersonas([]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => buscarPersonas(terminoBusqueda), 300);
    return () => clearTimeout(timer);
  }, [terminoBusqueda, buscarPersonas]);

  const seleccionarPersona = (persona) => {
    setFormData(prev => ({ ...prev, persona_id: persona.id }));
    setPersonaSeleccionada(persona);
    setTerminoBusqueda(`${persona.nombres} ${persona.primer_apellido} - ${persona.documento_identidad}`);
    setMostrarDropdown(false);
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // Limpiar selección al cerrar el modal
  const handleClose = () => {
    setPersonaSeleccionada(null);
    setTerminoBusqueda('');
    setPersonas([]);
    setFormData(prev => ({ ...prev, persona_id: '' }));
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Nueva Solicitud de Carnet" size="max-w-2xl">
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Buscador de persona */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Buscar persona</label>
          <div className="relative mt-1">
            <input
              type="text"
              placeholder="Cód. socio, código persona o documento..."
              value={terminoBusqueda}
              onChange={e => { setTerminoBusqueda(e.target.value); setMostrarDropdown(true); }}
              onFocus={() => setMostrarDropdown(true)}
              onBlur={() => setTimeout(() => setMostrarDropdown(false), 200)}
              className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
            {mostrarDropdown && (
              <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                {personas.length === 0 ? (
                  <div className="p-2 text-gray-500 text-sm">No se encontraron personas</div>
                ) : (
                  personas.map(p => (
                    <div
                      key={p.id}
                      className={`p-2 hover:bg-gray-100 cursor-pointer text-sm ${formData.persona_id === p.id ? 'bg-emerald-50' : ''}`}
                      onMouseDown={() => seleccionarPersona(p)}
                    >
                      <div className="font-medium">{p.nombres} {p.primer_apellido} {p.segundo_apellido}</div>
                      <div className="text-xs text-gray-500">
                        Cód. Socio: {p.cod_socio} | Cód. Persona: {p.cod_persona} | Doc: {p.documento_identidad}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tarjeta con los datos de la persona seleccionada */}
        {personaSeleccionada && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
            <h3 className="text-sm font-semibold text-emerald-800 mb-2">Datos del Solicitante</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
              <div>
                <span className="text-gray-600">Nombre completo:</span>{' '}
                <span className="font-medium text-gray-900">
                  {personaSeleccionada.nombres} {personaSeleccionada.primer_apellido} {personaSeleccionada.segundo_apellido}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Documento:</span>{' '}
                <span className="font-medium text-gray-900">{personaSeleccionada.documento_identidad}</span>
              </div>
              <div>
                <span className="text-gray-600">Cód. Socio:</span>{' '}
                <span className="font-medium text-gray-900">{personaSeleccionada.cod_socio}</span>
              </div>
              <div>
                <span className="text-gray-600">Cód. Persona:</span>{' '}
                <span className="font-medium text-gray-900">{personaSeleccionada.cod_persona}</span>
              </div>
              <div>
                <span className="text-gray-600">Comunidad:</span>{' '}
                <span className="font-medium text-gray-900">{personaSeleccionada.comunidad_descripcion || '—'}</span>
              </div>
              <div>
                <span className="text-gray-600">Regional:</span>{' '}
                <span className="font-medium text-gray-900">{personaSeleccionada.regional_descripcion || '—'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Avales */}
        <div className="grid grid-cols-3 gap-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.aval_comunidad}
              onChange={e => setFormData(prev => ({ ...prev, aval_comunidad: e.target.checked }))}
              className="rounded border-gray-300 text-emerald-600 shadow-sm focus:ring-emerald-500"
            />
            <span className="text-sm">Aval Comunidad</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.aval_regional}
              onChange={e => setFormData(prev => ({ ...prev, aval_regional: e.target.checked }))}
              className="rounded border-gray-300 text-emerald-600 shadow-sm focus:ring-emerald-500"
            />
            <span className="text-sm">Aval Regional</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.aval_otros}
              onChange={e => setFormData(prev => ({ ...prev, aval_otros: e.target.checked }))}
              className="rounded border-gray-300 text-emerald-600 shadow-sm focus:ring-emerald-500"
            />
            <span className="text-sm">Aval Otros</span>
          </label>
        </div>

        {/* Foto */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Foto del solicitante</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFotoChange}
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
          />
          {fotoPreview && <img src={fotoPreview} alt="Preview" className="mt-2 h-24 w-24 object-cover rounded border" />}
        </div>

        {/* Fecha vigencia y observaciones */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha Vigencia (opcional)</label>
            <input
              type="date"
              value={formData.fecha_vigencia}
              onChange={e => setFormData(prev => ({ ...prev, fecha_vigencia: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Observaciones</label>
            <textarea
              rows={2}
              value={formData.observaciones}
              onChange={e => setFormData(prev => ({ ...prev, observaciones: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t">
          <button type="button" onClick={handleClose} className="px-4 py-2 bg-gray-200 rounded-md">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-md">Guardar</button>
        </div>
      </form>
    </Modal>
  );
}