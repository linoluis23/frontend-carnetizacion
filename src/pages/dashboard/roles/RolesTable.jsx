import { RoleActions } from './RoleActions';

export function RolesTable({ roles, loading, estadosRol, onEditar, onAccion, onGestionarPermisos }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase">#</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Descripción</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={5} className="text-center py-4">Cargando...</td></tr>
          ) : roles.length === 0 ? (
            <tr><td colSpan={5} className="text-center py-4 text-gray-500">No se encontraron roles</td></tr>
          ) : (
            roles.map((rol, index) => (
              <tr key={rol.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{rol.nombre}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{rol.descripcion || '-'}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    rol.estado_rol === 'ACT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {estadosRol[rol.estado_rol] || rol.estado_rol}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm">
                  <RoleActions
                    rol={rol}
                    onEditar={onEditar}
                    onAccion={onAccion}
                    onGestionarPermisos={onGestionarPermisos} // <-- NUEVO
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