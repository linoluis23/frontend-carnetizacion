import { SolicitudActions } from './SolicitudActions';
import { formatearFecha } from '../../../utils/formatos'; // ajusta la ruta según tu estructura

export function SolicitudesTable({
  solicitudes,
  loading,
  estadosSolicitud,
  onAccion,
  tienePermiso,
  seleccionados,
  onToggleSeleccion,
  onSeleccionarTodos,
  onReimprimir,
}) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {/* Checkbox para seleccionar todos (ahora dentro de th) */}
            <th className="px-4 py-3">
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) {
                    const pendientes = solicitudes.filter(s => s.estado_solicitud === 'PEN').map(s => s.id);
                    onSeleccionarTodos({ target: { checked: true } }, pendientes);
                  } else {
                    onSeleccionarTodos({ target: { checked: false } }, []);
                  }
                }}
                checked={
                  solicitudes.filter(s => s.estado_solicitud === 'PEN').length > 0 &&
                  solicitudes.filter(s => s.estado_solicitud === 'PEN').every(s => seleccionados.includes(s.id))
                }
                className="rounded border-gray-300 text-emerald-600 shadow-sm focus:ring-emerald-500"
              />
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Solicitante</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Doc. Identidad</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Regional</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Comunidad</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha Solicitud</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr>
              <td colSpan={8} className="text-center py-4">Cargando...</td>
            </tr>
          ) : solicitudes.length === 0 ? (
            <tr>
              <td colSpan={8} className="text-center py-4 text-gray-500">No se encontraron solicitudes</td>
            </tr>
          ) : (
            solicitudes.map(sol => (
              <tr key={sol.id} className="hover:bg-gray-50">
                {/* Checkbox por fila (solo pendientes) */}
                <td className="px-4 py-3">
                  {sol.estado_solicitud === 'PEN' ? (
                    <input
                      type="checkbox"
                      checked={seleccionados.includes(sol.id)}
                      onChange={() => onToggleSeleccion(sol.id)}
                      className="rounded border-gray-300 text-emerald-600 shadow-sm focus:ring-emerald-500"
                    />
                  ) : null}
                </td>
                <td className="px-4 py-3 text-sm">
                  <div className="font-medium text-gray-900">{sol.nombres} {sol.primer_apellido}</div>
                  {sol.segundo_apellido && <div className="text-xs text-gray-500">{sol.segundo_apellido}</div>}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{sol.documento_identidad}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{sol.regional_descripcion || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{sol.comunidad_descripcion || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {formatearFecha(sol.fecha_solicitud)}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    sol.estado_solicitud === 'PEN' ? 'bg-yellow-100 text-yellow-800' :
                    sol.estado_solicitud === 'APR' ? 'bg-green-100 text-green-800' :
                    sol.estado_solicitud === 'REC' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {estadosSolicitud[sol.estado_solicitud] || sol.estado_solicitud}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <SolicitudActions
                    solicitud={sol}
                    onAccion={onAccion}
                    onReimprimir={onReimprimir} 
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}