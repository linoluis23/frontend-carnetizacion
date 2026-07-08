import { ProgramacionActions } from './ProgramacionActions';
import { formatearFecha } from '../../../utils/formatos';

export function ProgramacionesTable({ programaciones, loading, estados, onEditar, onAccion }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Regional</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vigencia</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={4} className="text-center py-4">Cargando...</td></tr>
          ) : programaciones.length === 0 ? (
            <tr><td colSpan={4} className="text-center py-4 text-gray-500">No hay programaciones</td></tr>
          ) : (
            programaciones.map(prog => (
              <tr key={prog.id} className="hover:bg-gray-50" title={prog.glosa || 'Sin glosa'}>
                <td className="px-4 py-3 text-sm">{prog.regional_descripcion || `Reg. ${prog.cod_reg}`}</td>
                <td className="px-4 py-3 text-sm">
                  {formatearFecha(prog.fecha_inicio)} — {formatearFecha(prog.fecha_fin)}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    prog.estado === 'ACT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {estados[prog.estado] || prog.estado}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <ProgramacionActions prog={prog} onEditar={onEditar} onAccion={onAccion} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}