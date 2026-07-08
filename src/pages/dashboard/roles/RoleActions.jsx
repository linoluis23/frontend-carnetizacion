export function RoleActions({ rol, onEditar, onAccion }) {
  const baseClass = "p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110 focus:outline-none";
  const iconClass = "w-4 h-4";

  return (
    <div className="flex items-center space-x-1">
      {rol.estado_rol === 'ACT' ? (
        <button
          onClick={() => onAccion('inactivar', rol)}
          title="Inactivar rol"
          className={`${baseClass} hover:bg-yellow-100`}
        >
          <svg className={`${iconClass} text-yellow-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      ) : (
        <button
          onClick={() => onAccion('activar', rol)}
          title="Activar rol"
          className={`${baseClass} hover:bg-green-100`}
        >
          <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}
      <button
        onClick={() => onEditar(rol)}
        title="Editar rol"
        className={`${baseClass} hover:bg-indigo-100`}
      >
        <svg className={`${iconClass} text-indigo-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      </button>
    </div>
  );
}