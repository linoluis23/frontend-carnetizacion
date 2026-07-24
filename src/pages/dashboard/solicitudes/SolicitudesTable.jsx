// src/pages/dashboard/solicitudes/SolicitudesTable.jsx
import { SolicitudesActions } from './SolicitudesActions';
import { formatearFecha } from '../../../utils/formatos';

export function SolicitudesTable({
  solicitudes,
  loading,
  estadosSolicitud,
  seleccionados,
  onToggleSeleccion,
  onSeleccionarTodos,
  onAccion,
  onEmitir,
  onVerCarnet,
  onRefresh,
  onVerificarFirma,
  onEditar,
  onPrevisualizar,
}) {
  const getFirmaEstado = (solicitud, nivel) => {
    const campoId = `firma_${nivel}_id`;
    const campoFecha = `firma_${nivel}_fecha`;
    const nombresMap = {
      comunal: 'Comunal',
      regional: 'Regional',
      departamental: 'Departamental'
    };
    const nombre = nombresMap[nivel] || nivel;

    if (solicitud[campoId]) {
      return {
        estado: 'completado',
        label: `✅ ${nombre}`,
        fecha: solicitud[campoFecha] ? formatearFecha(solicitud[campoFecha]) : '',
        tooltip: `Firmado el ${solicitud[campoFecha] ? formatearFecha(solicitud[campoFecha]) : 'fecha desconocida'}`
      };
    } else {
      return {
        estado: 'pendiente',
        label: `⏳ ${nombre}`,
        fecha: '',
        tooltip: 'Pendiente de firma'
      };
    }
  };

  const getProgresoFirmas = (solicitud) => {
    const firmas = ['comunal', 'regional', 'departamental'];
    const completadas = firmas.filter(n => solicitud[`firma_${n}_id`]);
    return {
      completadas: completadas.length,
      total: firmas.length,
      porcentaje: Math.round((completadas.length / firmas.length) * 100)
    };
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left">
              <input
                type="checkbox"
                onChange={(e) => {
                  const pendientes = solicitudes.filter(s => s.estado_solicitud === 'PEN').map(s => s.id);
                  onSeleccionarTodos(e, pendientes);
                }}
                className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Persona</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Programación</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Firmas</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={6} className="text-center py-4">Cargando...</td></tr>
          ) : solicitudes.length === 0 ? (
            <tr><td colSpan={6} className="text-center py-4 text-gray-500">No hay solicitudes</td></tr>
          ) : (
            solicitudes.map(sol => {
              const progreso = getProgresoFirmas(sol);
              const firmaComunal = getFirmaEstado(sol, 'comunal');
              const firmaRegional = getFirmaEstado(sol, 'regional');
              const firmaDepartamental = getFirmaEstado(sol, 'departamental');

              return (
                <tr key={sol.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {sol.estado_solicitud === 'PEN' && (
                      <input
                        type="checkbox"
                        checked={seleccionados.includes(sol.id)}
                        onChange={() => onToggleSeleccion(sol.id)}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium">{sol.nombres} {sol.primer_apellido}</div>
                    <div className="text-xs text-gray-500">Doc: {sol.documento_identidad}</div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {sol.prog_fecha_inicio && sol.prog_fecha_fin ? (
                      <span>
                        {formatearFecha(sol.prog_fecha_inicio)} — {formatearFecha(sol.prog_fecha_fin)}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              progreso.porcentaje === 100
                                ? 'bg-green-500'
                                : progreso.porcentaje > 0
                                ? 'bg-blue-500'
                                : 'bg-gray-300'
                            }`}
                            style={{ width: `${progreso.porcentaje}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500 whitespace-nowrap">
                          {progreso.completadas}/{progreso.total}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded-full ${firmaComunal.estado === 'completado' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}
                          title={firmaComunal.tooltip}
                        >
                          {firmaComunal.label}
                          {firmaComunal.fecha && ` (${firmaComunal.fecha})`}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full ${firmaRegional.estado === 'completado' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}
                          title={firmaRegional.tooltip}
                        >
                          {firmaRegional.label}
                          {firmaRegional.fecha && ` (${firmaRegional.fecha})`}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full ${firmaDepartamental.estado === 'completado' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}
                          title={firmaDepartamental.tooltip}
                        >
                          {firmaDepartamental.label}
                          {firmaDepartamental.fecha && ` (${firmaDepartamental.fecha})`}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      sol.estado_solicitud === 'PEN' ? 'bg-yellow-100 text-yellow-800' :
                      sol.estado_solicitud === 'APR' ? 'bg-green-100 text-green-800' :
                      sol.estado_solicitud === 'EMI' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {estadosSolicitud[sol.estado_solicitud] || sol.estado_solicitud}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <SolicitudesActions
                      solicitud={sol}
                      onAccion={onAccion}
                      onEmitir={onEmitir}
                      onVerCarnet={onVerCarnet}
                      onRefresh={onRefresh}
                      onVerificarFirma={onVerificarFirma}
                      onEditar={onEditar}
                      onPrevisualizar={onPrevisualizar}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}