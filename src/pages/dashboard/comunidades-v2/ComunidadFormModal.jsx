import { Modal } from '../../../components/ui/Modal';

export function ComunidadFormModal({
  modalForm, formData, departamentos, provinciasForm, regionalesForm,
  onClose, onSubmit, onFieldChange, onDepartamentoChange, onProvinciaChange
}) {
  return (
    <Modal
      isOpen={!!modalForm}
      onClose={onClose}
      title={modalForm?.tipo === 'crear' ? 'Nueva Comunidad' : 'Editar Comunidad'}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Departamento</label>
            <select required value={formData.cod_dep} onChange={(e) => onDepartamentoChange(parseInt(e.target.value))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
              <option value="">Seleccionar</option>
              {departamentos.map(dep => (
                <option key={dep.id} value={dep.cod_dep}>{dep.descripcion}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Provincia</label>
            <select required value={formData.cod_prov} disabled={!formData.cod_dep} onChange={(e) => onProvinciaChange(parseInt(e.target.value))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100">
              <option value="">Seleccionar</option>
              {provinciasForm.map(prov => (
                <option key={prov.id} value={prov.cod_prov}>{prov.descripcion}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Regional</label>
            <select required value={formData.cod_reg} disabled={!formData.cod_prov} onChange={(e) => onFieldChange('cod_reg', parseInt(e.target.value))} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100">
              <option value="">Seleccionar</option>
              {regionalesForm.map(reg => (
                <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
              ))}
            </select>
          </div>
           <div>
            <label className="block text-sm font-medium text-gray-700">Nombre Comunidad</label>
            <input type="text" required maxLength={150} value={formData.descripcion} onChange={(e) => onFieldChange('descripcion', e.target.value.toUpperCase())} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>
          <div className="md:col-span-2">
  <label className="block text-sm font-medium text-gray-700">Descripción Larga</label>
  <textarea
    maxLength={250}
    rows={3} // Define la altura inicial (3 líneas)
    value={formData.descripcion_corta}
    onChange={(e) => onFieldChange('descripcion_corta', e.target.value.toUpperCase())}
    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 resize-none" // 'resize-none' evita que el usuario lo deforme, opcional
  />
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