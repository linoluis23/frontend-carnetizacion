import { Modal } from '../../../components/ui/Modal';

export function ProgramacionFormModal({
  modalForm,
  formData,
  setFormData,
  departamentos,
  provinciasForm,
  regionalesForm,
  onClose,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={!!modalForm}
      onClose={onClose}
      title={modalForm?.tipo === 'crear' ? 'Nueva Programación' : 'Editar Programación'}
      size="max-w-xl"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Departamento */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Departamento</label>
            <select
              required
              value={formData.cod_dep}
              onChange={(e) =>
                setFormData(prev => ({
                  ...prev,
                  cod_dep: parseInt(e.target.value),
                  cod_prov: '',
                  cod_reg: '',
                }))
              }
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            >
              <option value="">Seleccionar departamento</option>
              {departamentos.map(dep => (
                <option key={dep.id} value={dep.cod_dep}>{dep.descripcion}</option>
              ))}
            </select>
          </div>

          {/* Provincia */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Provincia</label>
            <select
              required
              value={formData.cod_prov}
              disabled={!formData.cod_dep}
              onChange={(e) =>
                setFormData(prev => ({
                  ...prev,
                  cod_prov: parseInt(e.target.value),
                  cod_reg: '',
                }))
              }
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
            >
              <option value="">Seleccionar provincia</option>
              {provinciasForm.map(prov => (
                <option key={prov.id} value={prov.cod_prov}>{prov.descripcion}</option>
              ))}
            </select>
          </div>

          {/* Regional */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Regional</label>
            <select
              required
              value={formData.cod_reg}
              disabled={!formData.cod_prov}
              onChange={(e) =>
                setFormData(prev => ({
                  ...prev,
                  cod_reg: parseInt(e.target.value),
                }))
              }
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
            >
              <option value="">Seleccionar regional</option>
              {regionalesForm.map(reg => (
                <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
              ))}
            </select>
          </div>

          {/* Fecha Inicio */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha Inicio</label>
            <input
              type="date"
              required
              value={formData.fecha_inicio}
              onChange={(e) => setFormData(prev => ({ ...prev, fecha_inicio: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          {/* Fecha Fin */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha Fin</label>
            <input
              type="date"
              required
              value={formData.fecha_fin}
              onChange={(e) => setFormData(prev => ({ ...prev, fecha_fin: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>

          {/* Glosa */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Glosa (opcional)</label>
            <input
              type="text"
              maxLength={255}
              value={formData.glosa}
              onChange={(e) => setFormData(prev => ({ ...prev, glosa: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">
            Cancelar
          </button>
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">
            Guardar
          </button>
        </div>
      </form>
    </Modal>
  );
}