import React from 'react';
import { UsuarioActions } from './UsuarioActions';
import { HistorialRolesPanel } from './HistorialRolesPanel';

export function UsuariosTable({
  usuariosPaginados,
  loading,
  estadosUsuario,
  orden,
  paginaActual,
  registrosPorPagina,
  totalUsuarios,
  rolesExpandidos,
  onOrdenChange,
  onToggleHistorial,
  onAction,
  onEditar,
  onActivarRol,
  onDesactivarRol,
  onVerFoto,
  renderOrdenIcon,
}) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase">#</th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase">Foto</th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => onOrdenChange('nombres')}>
              <div className="flex items-center">Nombre{renderOrdenIcon('nombres')}</div>
            </th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase  cursor-pointer select-none" onClick={() => onOrdenChange('documento_identidad')}>
              <div className="flex items-center">Doc. Identidad{renderOrdenIcon('documento_identidad')}</div>
            </th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => onOrdenChange('email')}>
              <div className="flex items-center">Email{renderOrdenIcon('email')}</div>
            </th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => onOrdenChange('estado_usuario')}>
              <div className="flex items-center">Estado{renderOrdenIcon('estado_usuario')}</div>
            </th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => onOrdenChange('rol_nombre')}>
              <div className="flex items-center">Rol Activo{renderOrdenIcon('rol_nombre')}</div>
            </th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase">Historial</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={9} className="text-center py-4 text-gray-500">Cargando...</td></tr>
          ) : usuariosPaginados.length === 0 ? (
            <tr><td colSpan={9} className="text-center py-4 text-gray-500">No se encontraron usuarios</td></tr>
          ) : (
            usuariosPaginados.map((usuario, index) => (
              <React.Fragment key={usuario.id}>
                <tr className="hover:bg-gray-50">
                  <td className="px-2 py-1 whitespace-nowrap text-sm text-gray-500">
                    {(paginaActual - 1) * (registrosPorPagina === 'todos' ? totalUsuarios : registrosPorPagina) + index + 1}
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap">
                    {usuario.foto ? (
                      <img src={usuario.foto} alt="Foto" className="h-10 w-10 rounded-full object-cover border border-gray-300" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs font-bold">
                        {usuario.nombres?.charAt(0)}{usuario.primer_apellido?.charAt(0)}
                      </div>
                    )}
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap text-sm font-medium text-gray-900">
                    {usuario.nombres} {usuario.primer_apellido}
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap text-sm text-gray-600">
                    {usuario.documento_identidad || '—'}
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap text-sm text-gray-600">{usuario.email}</td>
                  <td className="px-2 py-1 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      usuario.estado_usuario === 'ACT' ? 'bg-green-100 text-green-800' :
                      usuario.estado_usuario === 'BLO' ? 'bg-red-100 text-red-800' : 
                      usuario.estado_usuario === 'ELI' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {estadosUsuario[usuario.estado_usuario] || usuario.estado_usuario}
                    </span>
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap text-sm text-gray-600">
                    {usuario.rol_nombre ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">{usuario.rol_nombre}</span>
                    ) : (
                      <span className="text-gray-400">Sin rol</span>
                    )}
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap text-sm">
                    <UsuarioActions
                      usuario={usuario}
                      onAction={onAction}
                      onEditar={onEditar}
                      onActivarRol={onActivarRol}
                      onDesactivarRol={onDesactivarRol}
                      onVerFoto={onVerFoto}
                    />
                  </td>
                  <td className="px-2 py-1 whitespace-nowrap text-sm">
                    <button
                      onClick={() => onToggleHistorial(usuario.id)}
                      className="p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110 focus:outline-none hover:bg-gray-200"
                      title={rolesExpandidos[usuario.id] ? 'Contraer historial' : 'Expandir historial'}
                    >
                      <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={rolesExpandidos[usuario.id] ? "M5 12h14" : "M12 5v14m7-7H5"} />
                      </svg>
                    </button>
                  </td>
                </tr>
                {rolesExpandidos[usuario.id] && (
                  <tr key={`historial-${usuario.id}`}>
                    <td colSpan={9} className="px-2 py-2 bg-gray-50">
                      <HistorialRolesPanel historial={rolesExpandidos[usuario.id]} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}