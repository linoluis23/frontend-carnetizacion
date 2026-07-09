import { useState } from 'react';   // ← CORRECCIÓN: importar useState

import { Modal } from '../../../components/ui/Modal';

export function PersonaFormModal({
  modalForm,
  formData,
  tiposSocio,
  tiposDocumento,
  generos,
  departamentos,
  provinciasForm,
  regionalesForm,
  comunidadesForm,
  onClose,
  onSubmit,
  onFieldChange,
}) {
    const [comDropdownOpen, setComDropdownOpen] = useState(false);

  return (
    <Modal
      isOpen={!!modalForm}
      onClose={onClose}
      title={modalForm?.tipo === 'crear' ? 'Nueva Persona' : 'Editar Persona'}
      size="max-w-7xl"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Fila 1: Ubicación */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Departamento</label>
            <select
              required
              value={formData?.cod_dep || ''}
              onChange={(e) => onFieldChange('cod_dep', parseInt(e.target.value))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            >
              <option value="">Seleccionar</option>
              {departamentos.map(dep => (
                <option key={dep.id} value={dep.cod_dep}>{dep.descripcion}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Provincia</label>
            <select
              required
              value={formData?.cod_prov || ''}
              disabled={!formData?.cod_dep}
              onChange={(e) => onFieldChange('cod_prov', parseInt(e.target.value))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
            >
              <option value="">Seleccionar</option>
              {provinciasForm.map(prov => (
                <option key={prov.id} value={prov.cod_prov}>{prov.descripcion}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Regional</label>
            <select
              required
              value={formData?.cod_reg || ''}
              disabled={!formData?.cod_prov}
              onChange={(e) => onFieldChange('cod_reg', parseInt(e.target.value))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
            >
              <option value="">Seleccionar</option>
              {regionalesForm.map(reg => (
                <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
              ))}
            </select>
          </div>




          <div>
            <label className="block text-sm font-medium text-gray-700">Comunidad</label>
            <div className="relative mt-1">
              <button
                type="button"
                disabled={!formData?.cod_reg}
                onClick={() => setComDropdownOpen(!comDropdownOpen)}
                onBlur={() => setTimeout(() => setComDropdownOpen(false), 200)}
                className={`w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-left ${
                  !formData?.cod_reg
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white hover:border-gray-400'
                }`}
              >
                {formData?.cod_com
                  ? comunidadesForm.find(c => c.cod_com === formData.cod_com)?.descripcion || 'Seleccionar'
                  : 'Seleccionar comunidad'}
              </button>
              {comDropdownOpen && formData?.cod_reg && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {comunidadesForm.length === 0 ? (
                    <div className="p-2 text-sm text-gray-500">No hay comunidades disponibles</div>
                  ) : (
                    comunidadesForm.map(com => (
                      <div
                        key={com.id}
                        className={`p-2 hover:bg-gray-100 cursor-pointer text-sm ${
                          formData.cod_com === com.cod_com ? 'bg-emerald-50' : ''
                        }`}
                        onMouseDown={() => {
                          onFieldChange('cod_com', com.cod_com);
                          setComDropdownOpen(false);
                        }}
                      >
                        <div>{com.descripcion}</div>
                        {com.descripcion_corta && (
                          <div className="text-xs text-gray-400">{com.descripcion_corta}</div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>






          {/* Fila 2: Tipo Socio, Tipo Documento, Documento, Complemento */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Tipo Socio</label>
            <select
              value={formData?.tipo_socio || ''}
              onChange={(e) => onFieldChange('tipo_socio', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            >
              <option value="">Seleccionar</option>
              {Object.entries(tiposSocio)
                .sort(([, a], [, b]) => b.localeCompare(a))
                .map(([codigo, desc]) => (
                  <option key={codigo} value={codigo}>{desc}</option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Tipo Documento</label>
            <select
              value={formData?.tipo_documento || ''}
              onChange={(e) => onFieldChange('tipo_documento', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            >
              <option value="">Seleccionar</option>
              {Object.entries(tiposDocumento).map(([codigo, desc]) => (
                <option key={codigo} value={codigo}>{desc}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Documento Identidad</label>
            <input
              required
              value={formData?.documento_identidad || ''}
              onChange={(e) => onFieldChange('documento_identidad', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Complemento</label>
            <input
              value={formData?.cod_complementario || ''}
              onChange={(e) => onFieldChange('cod_complementario', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          {/* Fila 3: Código Socio, Nombres, Primer Apellido, Segundo Apellido */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Código Socio</label>
            <input
              required
              value={formData?.cod_socio || ''}
              onChange={(e) => onFieldChange('cod_socio', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Nombres</label>
            <input
              required
              value={formData?.nombres || ''}
              onChange={(e) => onFieldChange('nombres', e.target.value.toUpperCase())}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Primer Apellido</label>
            <input
              required
              value={formData?.primer_apellido || ''}
              onChange={(e) => onFieldChange('primer_apellido', e.target.value.toUpperCase())}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Segundo Apellido</label>
            <input
              value={formData?.segundo_apellido || ''}
              onChange={(e) => onFieldChange('segundo_apellido', e.target.value.toUpperCase())}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          {/* Fila 4: Género, Fecha Nacimiento, Lugar Nacimiento, Estado Civil */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Género</label>
            <select
              value={formData?.genero || ''}
              onChange={(e) => onFieldChange('genero', e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            >
              <option value="">Seleccionar</option>
              {Object.entries(generos).map(([codigo, desc]) => (
                <option key={codigo} value={codigo}>{desc}</option>
              ))}
            </select>
          </div>

         <div>
  <label className="block text-sm font-medium text-gray-700">Fecha Nacimiento</label>
  <input
    type="date"
    value={formData?.fecha_nacimiento || ''}
    onChange={(e) => onFieldChange('fecha_nacimiento', e.target.value)}
    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
  />
  {formData?.fecha_nacimiento && (
    <p className="mt-1 text-xs text-gray-500">
      {new Date(formData.fecha_nacimiento + 'T12:00:00').toLocaleDateString('es-BO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })}
    </p>
  )}
</div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Lugar Nacimiento</label>
            <input
              value={formData?.lugar_nacimiento || ''}
              onChange={(e) => onFieldChange('lugar_nacimiento', e.target.value.toUpperCase())}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          <div>
  <label className="block text-sm font-medium text-gray-700">Estado Civil</label>
  <select
    value={formData?.estado_civil || ''}
    onChange={(e) => onFieldChange('estado_civil', e.target.value)}
    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
  >
    <option value="">Seleccionar</option>
    <option value="Soltero">SOLTERO(A)</option>
    <option value="Casado">CASADO(A)</option>
    <option value="Casado">VIUDO(A)</option>
    <option value="Casado">DIVORCIADO(A)</option>
    {/* Puedes añadir más opciones aquí si es necesario */}
  </select>
</div>

          {/* Fila 5: Celular, Correo, Dirección (ocupa 2 columnas) */}
          <div>
  <label className="block text-sm font-medium text-gray-700">Celular</label>
  <div className="mt-1 flex items-center">
    <span className="inline-flex items-center px-3 py-2 border border-r-0 border-gray-300 rounded-l-md bg-gray-100 text-gray-600 text-sm">
      +591
    </span>
    <input
      type="text"
      inputMode="numeric"
      value={formData?.celular || ''}
      onChange={(e) => {
        const soloNumeros = e.target.value.replace(/\D/g, '');
        onFieldChange('celular', soloNumeros);
      }}
      placeholder="Número de celular"
      className="block w-full border border-gray-300 rounded-r-md shadow-sm py-2 px-3 focus:ring-emerald-500 focus:border-emerald-500"
    />
  </div>
</div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Correo Electrónico</label>
            <input
              type="email"
              value={formData?.correo_electronico || ''}
              onChange={(e) => onFieldChange('correo_electronico', e.target.value.toLowerCase())}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Dirección Domicilio</label>
            <input
              value={formData?.direccion_domicilio || ''}
              onChange={(e) => onFieldChange('direccion_domicilio', e.target.value.toUpperCase())}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">
            Cancelar
          </button>
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded">
            Guardar
          </button>
        </div>
      </form>
    </Modal>
  );
}