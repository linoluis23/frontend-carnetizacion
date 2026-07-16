import { useState, useEffect } from 'react';
import { obtenerPermisosDeRol, asignarPermiso, removerPermiso } from '../../../services/rol-permiso.service';
import { permisoService } from '../../../services/permiso.service';
import { usePermisos } from '../../../hooks/usePermisos';
import { Paginador } from '../../../components/ui/Paginador';

export function AsignarPermisosModal({ isOpen, onClose, rolId, rolNombre, onToast }) {
  const { tienePermiso } = usePermisos();
  const [loading, setLoading] = useState(false);
  const [permisosAsignados, setPermisosAsignados] = useState([]);
  const [todosPermisos, setTodosPermisos] = useState([]);
  const [selectedAsignados, setSelectedAsignados] = useState([]);
  const [selectedDisponibles, setSelectedDisponibles] = useState([]);
  const [pageAsignados, setPageAsignados] = useState(1);
  const [pageDisponibles, setPageDisponibles] = useState(1);
  const [itemsPerPageAsignados, setItemsPerPageAsignados] = useState(5);
  const [itemsPerPageDisponibles, setItemsPerPageDisponibles] = useState(5);

  const cargarDatos = async () => {
    if (!rolId) return;
    setLoading(true);
    try {
      const [asignadosRes, todosRes] = await Promise.all([
        obtenerPermisosDeRol(rolId),
        permisoService.listar(),
      ]);
      setPermisosAsignados(asignadosRes.data.datos || []);
      setTodosPermisos(todosRes.data.datos || []);
      // Limpiar selecciones
      setSelectedAsignados([]);
      setSelectedDisponibles([]);
    } catch (error) {
      onToast?.({
        mensaje: error?.response?.data?.mensaje || 'Error al cargar datos',
        tipo: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && rolId) {
      cargarDatos();
    }
  }, [isOpen, rolId]);

  // Calcular permisos disponibles (no asignados)
  const permisosDisponibles = todosPermisos.filter(
    (p) => !permisosAsignados.some((asig) => asig.permiso_id === p.id)
  );

  // Paginación para asignados
  const totalAsignados = permisosAsignados.length;
  const totalPagesAsignados = itemsPerPageAsignados === 'todos' ? 1 : Math.ceil(totalAsignados / itemsPerPageAsignados);
  const startAsignados = itemsPerPageAsignados === 'todos' ? 0 : (pageAsignados - 1) * itemsPerPageAsignados;
  const endAsignados = itemsPerPageAsignados === 'todos' ? totalAsignados : Math.min(startAsignados + itemsPerPageAsignados, totalAsignados);
  const currentAsignados = permisosAsignados.slice(startAsignados, endAsignados);

  // Paginación para disponibles
  const totalDisponibles = permisosDisponibles.length;
  const totalPagesDisponibles = itemsPerPageDisponibles === 'todos' ? 1 : Math.ceil(totalDisponibles / itemsPerPageDisponibles);
  const startDisponibles = itemsPerPageDisponibles === 'todos' ? 0 : (pageDisponibles - 1) * itemsPerPageDisponibles;
  const endDisponibles = itemsPerPageDisponibles === 'todos' ? totalDisponibles : Math.min(startDisponibles + itemsPerPageDisponibles, totalDisponibles);
  const currentDisponibles = permisosDisponibles.slice(startDisponibles, endDisponibles);

  const handleToggleAsignado = (permisoId) => {
    setSelectedAsignados(prev =>
      prev.includes(permisoId)
        ? prev.filter(id => id !== permisoId)
        : [...prev, permisoId]
    );
  };

  const handleToggleDisponible = (permisoId) => {
    setSelectedDisponibles(prev =>
      prev.includes(permisoId)
        ? prev.filter(id => id !== permisoId)
        : [...prev, permisoId]
    );
  };

  const handleSelectAllAsignados = () => {
    if (selectedAsignados.length === currentAsignados.length) {
      setSelectedAsignados([]);
    } else {
      setSelectedAsignados(currentAsignados.map(p => p.permiso_id));
    }
  };

  const handleSelectAllDisponibles = () => {
    if (selectedDisponibles.length === currentDisponibles.length) {
      setSelectedDisponibles([]);
    } else {
      setSelectedDisponibles(currentDisponibles.map(p => p.id));
    }
  };

  const handleRemoverSeleccionados = async () => {
    if (selectedAsignados.length === 0) {
      onToast?.({ mensaje: 'Seleccione al menos un permiso para remover', tipo: 'warning' });
      return;
    }
    if (!window.confirm(`¿Remover ${selectedAsignados.length} permiso(s)?`)) return;
    try {
      for (const permisoId of selectedAsignados) {
        await removerPermiso(rolId, permisoId);
      }
      onToast?.({ mensaje: `${selectedAsignados.length} permiso(s) removido(s)`, tipo: 'success' });
      cargarDatos();
    } catch (error) {
      onToast?.({
        mensaje: error?.response?.data?.mensaje || 'Error al remover permisos',
        tipo: 'error',
      });
    }
  };

  const handleAsignarSeleccionados = async () => {
    if (selectedDisponibles.length === 0) {
      onToast?.({ mensaje: 'Seleccione al menos un permiso para asignar', tipo: 'warning' });
      return;
    }
    try {
      for (const permisoId of selectedDisponibles) {
        await asignarPermiso(rolId, permisoId);
      }
      onToast?.({ mensaje: `${selectedDisponibles.length} permiso(s) asignado(s)`, tipo: 'success' });
      cargarDatos();
    } catch (error) {
      onToast?.({
        mensaje: error?.response?.data?.mensaje || 'Error al asignar permisos',
        tipo: 'error',
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">
            Permisos del rol: <span className="text-emerald-600">{rolNombre}</span>
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
        </div>

        {loading ? (
          <p className="text-center py-4">Cargando...</p>
        ) : (
          <>
            {/* Permisos Asignados */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-gray-700">Permisos asignados ({totalAsignados})</h4>
                {tienePermiso('roles.editar') && currentAsignados.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={handleSelectAllAsignados}
                      className="px-4 py-2 bg-lime-500 text-white rounded-lg hover:bg-lime-600"
                    >
                      {selectedAsignados.length === currentAsignados.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
                    </button>
                    <button
                      onClick={handleRemoverSeleccionados}
                      disabled={selectedAsignados.length === 0}
                      className="px-4 py-2 bg-rose-800 text-white rounded-lg hover:bg-rose-500"
                    >
                      Remover seleccionados ({selectedAsignados.length})
                    </button>
                  </div>
                )}
              </div>

              {totalAsignados === 0 ? (
                <p className="text-sm text-gray-500">Ningún permiso asignado</p>
              ) : (
                <>
                  <div className="border rounded overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          {tienePermiso('roles.editar') && (
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              <input
                                type="checkbox"
                                checked={selectedAsignados.length === currentAsignados.length && currentAsignados.length > 0}
                                onChange={handleSelectAllAsignados}
                              />
                            </th>
                          )}
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {currentAsignados.map((asig) => (
                          <tr key={asig.permiso_id} className="hover:bg-gray-50">
                            {tienePermiso('roles.editar') && (
                              <td className="px-4 py-2">
                                <input
                                  type="checkbox"
                                  checked={selectedAsignados.includes(asig.permiso_id)}
                                  onChange={() => handleToggleAsignado(asig.permiso_id)}
                                />
                              </td>
                            )}
                            <td className="px-4 py-2 text-sm font-mono">{asig.codigo}</td>
                            <td className="px-4 py-2 text-sm">{asig.nombre}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {totalAsignados > 0 && (
                    <Paginador
                      paginaActual={pageAsignados}
                      totalPaginas={totalPagesAsignados}
                      registrosPorPagina={itemsPerPageAsignados}
                      onPaginaChange={setPageAsignados}
                      onRegistrosPorPaginaChange={(e) => {
                        const val = e.target.value;
                        setItemsPerPageAsignados(val === 'todos' ? 'todos' : Number(val));
                        setPageAsignados(1);
                      }}
                    />
                  )}
                </>
              )}
            </div>

            {/* Permisos Disponibles */}
            {tienePermiso('roles.editar') && (
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-medium text-gray-700">Permisos disponibles ({totalDisponibles})</h4>
                  {totalDisponibles > 0 && (
                    <div className="flex gap-2">
                      <button
                        onClick={handleSelectAllDisponibles}
                        className="px-4 py-2 bg-lime-500 text-white rounded-lg hover:bg-lime-600"
                      >
                        {selectedDisponibles.length === currentDisponibles.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
                      </button>
                      <button
                        onClick={handleAsignarSeleccionados}
                        disabled={selectedDisponibles.length === 0}
                        className="px-4 py-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-500"
                      >
                        Asignar seleccionados ({selectedDisponibles.length})
                      </button>
                    </div>
                  )}
                </div>

                {totalDisponibles === 0 ? (
                  <p className="text-sm text-gray-500">Todos los permisos ya están asignados</p>
                ) : (
                  <>
                    <div className="border rounded overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                              <input
                                type="checkbox"
                                checked={selectedDisponibles.length === currentDisponibles.length && currentDisponibles.length > 0}
                                onChange={handleSelectAllDisponibles}
                              />
                            </th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {currentDisponibles.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50">
                              <td className="px-4 py-2">
                                <input
                                  type="checkbox"
                                  checked={selectedDisponibles.includes(p.id)}
                                  onChange={() => handleToggleDisponible(p.id)}
                                />
                              </td>
                              <td className="px-4 py-2 text-sm font-mono">{p.codigo}</td>
                              <td className="px-4 py-2 text-sm">{p.nombre}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {totalDisponibles > 0 && (
                      <Paginador
                        paginaActual={pageDisponibles}
                        totalPaginas={totalPagesDisponibles}
                        registrosPorPagina={itemsPerPageDisponibles}
                        onPaginaChange={setPageDisponibles}
                        onRegistrosPorPaginaChange={(e) => {
                          const val = e.target.value;
                          setItemsPerPageDisponibles(val === 'todos' ? 'todos' : Number(val));
                          setPageDisponibles(1);
                        }}
                      />
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-200">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}