import { AutoridadActions } from './AutoridadActions';
import { formatearFecha } from '../../../utils/formatos';

export function AutoridadesTable({ autoridades, loading, estadosAutoridad, onEditar, onAccion, onGenerarCertificado }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Persona</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cargo</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ámbito</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vigencia</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={6} className="text-center py-4">Cargando...</td></tr>
          ) : autoridades.length === 0 ? (
            <tr><td colSpan={6} className="text-center py-4 text-gray-500">No hay autoridades registradas</td></tr>
          ) : (
            autoridades.map(aut => (
              <tr key={aut.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm">
                  <div className="font-medium">{aut.nombres} {aut.primer_apellido}</div>
                  <div className="text-xs text-gray-500">{aut.documento_identidad}</div>
                </td>
                <td className="px-4 py-3 text-sm" title={aut.glosa || 'Sin glosa'}>
                  {aut.cargo_descripcion}
                </td>
                <td className="px-4 py-3 text-sm">
                  {aut.com_descripcion || aut.reg_descripcion || aut.dep_descripcion || '—'}
                </td>
                <td className="px-4 py-3 text-sm">
                  {formatearFecha(aut.fecha_inicio)} — {aut.fecha_fin ? formatearFecha(aut.fecha_fin) : 'Actualidad'}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    aut.estado === 'ACT' ? 'bg-green-100 text-green-800' :
                    aut.estado === 'INA' ? 'bg-gray-100 text-gray-800' :
                    aut.estado === 'SUS' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {estadosAutoridad[aut.estado] || aut.estado}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <AutoridadActions
                    autoridad={aut}
                    onEditar={onEditar}
                    onAccion={onAccion}
                        onGenerarCertificado={onGenerarCertificado}   // ← PASAR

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