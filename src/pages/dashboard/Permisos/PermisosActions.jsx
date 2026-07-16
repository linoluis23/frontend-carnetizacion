const baseClass = "p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110 focus:outline-none";
const iconClass = "w-4 h-4";

export function PermisosActions({ permiso, onEditar, onAccion, tienePermiso }) {
  const estado = permiso.estado; // 'ACT', 'INA', 'ELI'

  return (
    <div className="flex items-center space-x-1">
      {/* Botón Activar - solo si está inactivo */}
      {estado === 'INA' && tienePermiso('permisos.activar') && (
        <button
          onClick={() => onAccion('activar', permiso)}
          title="Activar"
          className={`${baseClass} hover:bg-green-100`}
        >
          <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}

      {/* Botón Inactivar - solo si está activo */}
      {estado === 'ACT' && tienePermiso('permisos.inactivar') && (
        <button
          onClick={() => onAccion('inactivar', permiso)}
          title="Inactivar"
          className={`${baseClass} hover:bg-yellow-100`}
        >
          <svg className={`${iconClass} text-yellow-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}

      {/* Botón Editar - siempre que tenga permiso, excepto si está eliminado (opcional) */}
      {tienePermiso('permisos.editar') && (
        <button onClick={() => onEditar(permiso)} title="Editar" className={`${baseClass} hover:bg-indigo-100`}>
          <svg className={`${iconClass} text-indigo-800`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
          </svg>
        </button>
      )}

      {/* Botón Eliminar - solo si no está eliminado */}
      {estado !== 'ELI' && tienePermiso('permisos.eliminar') && (
        <button onClick={() => onAccion('eliminar', permiso)} title="Eliminar" className={`${baseClass} hover:bg-red-100`}>
          <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
}