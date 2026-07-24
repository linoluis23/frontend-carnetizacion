import { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { personaService } from '../../../services/persona.service';
import { parametroService } from '../../../services/parametro.service';

export function AutoridadFormModal({
  isOpen,
  onClose,
  formData,
  setFormData,
  cargos,
  personas,
  onSubmit,
  busquedaPersona,
  setBusquedaPersona,
  modoEdicion,
  //departamentos,
  //provinciasForm,
  //regionalesForm,
  //comunidadesForm,
    departamentos = [],
  provinciasForm = [],
  regionalesForm = [],
  comunidadesForm = [],
}) {
  const selectedCargo = cargos.find(c => c.id === formData.cargo_id);
  const nivel = selectedCargo?.nivel;

  const [personasFiltradas, setPersonasFiltradas] = useState([]);
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const [estadosAutoridad, setEstadosAutoridad] = useState({});

  // Cargar estados de autoridad al abrir
  useEffect(() => {
    if (isOpen) {
      parametroService.obtenerPorGrupo('ESTADO_AUTORIDAD')
        .then(res => setEstadosAutoridad(res.data.datos || {}))
        .catch(() => setEstadosAutoridad({}));
    }
  }, [isOpen]);

  // Cargar personas según ámbito geográfico
  useEffect(() => {
    if (!isOpen || !nivel) return;
    let params = { estado: 'ACT' };
    if (nivel === 'REGIONAL' && formData.cod_reg) {
      params.cod_reg = formData.cod_reg;
    } else if (nivel === 'COMUNAL' && formData.cod_com) {
      params.cod_com = formData.cod_com;
    }

    personaService.listar(params)
      .then(res => {
        const lista = res.data.datos || [];
        setPersonasFiltradas(lista);
      })
      .catch(() => setPersonasFiltradas([]));
  }, [nivel, formData.cod_reg, formData.cod_com, isOpen]);

  // Filtrar personas localmente por texto
  const personasMostradas = busquedaPersona
    ? personasFiltradas.filter(p =>
        p.nombres.toLowerCase().includes(busquedaPersona.toLowerCase()) ||
        p.primer_apellido.toLowerCase().includes(busquedaPersona.toLowerCase()) ||
        p.documento_identidad?.includes(busquedaPersona)
      )
    : personasFiltradas;

  // Limpiar campos geográficos al cambiar de cargo
  useEffect(() => {
    if (nivel) {
      setFormData(prev => ({
        ...prev,
        cod_dep: '', cod_prov: '', cod_reg: '', cod_com: '',
      }));
      setBusquedaPersona('');
    }
  }, [formData.cargo_id]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modoEdicion ? 'Editar Autoridad' : 'Nueva Autoridad'} size="max-w-3xl">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Cargo */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Cargo</label>
            <select
              required
              disabled={modoEdicion}
              value={formData.cargo_id}
              onChange={e => setFormData(prev => ({ ...prev, cargo_id: parseInt(e.target.value) }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
            >
              <option value="">Seleccionar cargo</option>
              {cargos.map(c => (
                <option key={c.id} value={c.id}>{c.descripcion} ({c.nivel})</option>
              ))}
            </select>
          </div>

          {/* Departamento (todos los niveles) */}
          {(nivel === 'DEPARTAMENTAL' || nivel === 'REGIONAL' || nivel === 'COMUNAL') && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Departamento</label>
              <select
                required
                value={formData.cod_dep}
                onChange={e => setFormData(prev => ({
                  ...prev,
                  cod_dep: parseInt(e.target.value),
                  cod_prov: '',
                  cod_reg: '',
                  cod_com: '',
                }))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
              >
                <option value="">Seleccionar</option>
                {departamentos.map(dep => (
                  <option key={dep.id} value={dep.cod_dep}>{dep.descripcion}</option>
                ))}
              </select>
            </div>
          )}

          {/* Provincia y Regional (REGIONAL) */}
          {nivel === 'REGIONAL' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Provincia</label>
                <select
                  required
                  value={formData.cod_prov}
                  disabled={!formData.cod_dep}
                  onChange={e => setFormData(prev => ({
                    ...prev,
                    cod_prov: parseInt(e.target.value),
                    cod_reg: '',
                  }))}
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
                  value={formData.cod_reg}
                  disabled={!formData.cod_prov}
                  onChange={e => setFormData(prev => ({ ...prev, cod_reg: parseInt(e.target.value) }))}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
                >
                  <option value="">Seleccionar</option>
                  {regionalesForm.map(reg => (
                    <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Provincia, Regional y Comunidad (COMUNAL) */}
          {nivel === 'COMUNAL' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Provincia</label>
                <select
                  required
                  value={formData.cod_prov}
                  disabled={!formData.cod_dep}
                  onChange={e => setFormData(prev => ({
                    ...prev,
                    cod_prov: parseInt(e.target.value),
                    cod_reg: '',
                    cod_com: '',
                  }))}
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
                  value={formData.cod_reg}
                  disabled={!formData.cod_prov}
                  onChange={e => setFormData(prev => ({
                    ...prev,
                    cod_reg: parseInt(e.target.value),
                    cod_com: '',
                  }))}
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
                <select
                  required
                  value={formData.cod_com}
                  disabled={!formData.cod_reg}
                  onChange={e => setFormData(prev => ({ ...prev, cod_com: parseInt(e.target.value) }))}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 disabled:bg-gray-100"
                >
                  <option value="">Seleccionar</option>
                  {comunidadesForm.map(com => (
                    <option key={com.id} value={com.cod_com}>{com.descripcion}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* Persona con buscador */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Persona</label>
            <div className="relative mt-1">
              <input
                type="text"
                placeholder="Buscar persona por nombre o CI..."
                value={busquedaPersona}
                onChange={e => { setBusquedaPersona(e.target.value); setMostrarDropdown(true); }}
                onFocus={() => setMostrarDropdown(true)}
                onBlur={() => setTimeout(() => setMostrarDropdown(false), 200)}
                className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10"
              />
              <svg className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {mostrarDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {personasMostradas.length === 0 ? (
                    <div className="p-2 text-gray-500 text-sm">No se encontraron personas</div>
                  ) : (
                    personasMostradas.map(p => (
                      <div
                        key={p.id}
                        className={`p-2 hover:bg-gray-100 cursor-pointer text-sm ${formData.persona_id === p.id ? 'bg-emerald-50' : ''}`}
                        onMouseDown={() => {
                          setFormData(prev => ({ ...prev, persona_id: p.id }));
                          setBusquedaPersona(`${p.nombres} ${p.primer_apellido} - ${p.documento_identidad}`);
                          setMostrarDropdown(false);
                        }}
                      >
                        {p.nombres} {p.primer_apellido} {p.segundo_apellido} - {p.documento_identidad}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Fechas */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha Inicio</label>
            <input type="date" required value={formData.fecha_inicio}
              onChange={e => setFormData(prev => ({ ...prev, fecha_inicio: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha Fin (opcional)</label>
            <input type="date" value={formData.fecha_fin}
              onChange={e => setFormData(prev => ({ ...prev, fecha_fin: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>

          {/* Glosa */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Glosa (motivo)</label>
            <textarea type="text" maxLength={255} value={formData.glosa}
              onChange={e => setFormData(prev => ({ ...prev, glosa: e.target.value }))}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
          </div>

          {/* Estado (solo en edición) */}
          {modoEdicion && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Estado</label>
              <select value={formData.estado || ''}
                onChange={e => setFormData(prev => ({ ...prev, estado: e.target.value }))}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
                {Object.entries(estadosAutoridad).map(([codigo, descripcion]) => (
                  <option key={codigo} value={codigo}>{descripcion}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Cancelar</button>
          <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700">Guardar</button>
        </div>
      </form>
    </Modal>
  );
}