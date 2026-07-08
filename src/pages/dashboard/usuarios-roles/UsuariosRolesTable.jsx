import { UsuarioRolActions } from './UsuarioRolActions';

export function UsuariosRolesTable({ rolesAsignados, loading, onAccion }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha Asignación</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={4} className="text-center py-4">Cargando...</td></tr>
          ) : rolesAsignados.length === 0 ? (
            <tr><td colSpan={4} className="text-center py-4 text-gray-500">No tiene roles asignados</td></tr>
          ) : (
            rolesAsignados.map(asig => (
              <tr key={asig.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{asig.rol_nombre}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${asig.estado_usuario_rol === 'ACT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {asig.estado_usuario_rol === 'ACT' ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                  {new Date(asig.fecha_asignacion).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm">
                  <UsuarioRolActions asignacion={asig} onAccion={onAccion} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}