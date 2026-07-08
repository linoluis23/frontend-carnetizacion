import { ComunidadActions } from './ComunidadActions';

export function ComunidadesTable({ comunidades, loading, estados, onEditar, onAccion }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Regional</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={6} className="text-center py-4">Cargando...</td></tr>
          ) : comunidades.length === 0 ? (
            <tr><td colSpan={6} className="text-center py-4 text-gray-500">No se encontraron comunidades</td></tr>
          ) : (
            comunidades.map((com, index) => (
              <tr key={com.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{com.cod_com}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                  {com.descripcion}
                  {com.descripcion_corta && <div className="text-xs text-gray-400">{com.descripcion_corta}</div>}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{com.descripcion_regional || `Reg. ${com.cod_reg}`}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${com.estado === 'ACT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {estados[com.estado] || com.estado}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm">
                  <ComunidadActions comunidad={com} onEditar={onEditar} onAccion={onAccion} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}