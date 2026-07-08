const baseClass = "p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110 focus:outline-none";
const iconClass = "w-4 h-4";

export function UsuarioRolActions({ asignacion, onAccion }) {
  return (
    <div className="flex items-center space-x-1">
      {asignacion.estado_usuario_rol === 'ACT' ? (
        <button
          onClick={() => onAccion('desactivar', asignacion)}
          title="Desactivar rol"
          className={`${baseClass} hover:bg-red-100`}
        >
          <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      ) : (
        <button
          onClick={() => onAccion('reactivar', asignacion)}
          title="Reactivar rol"
          className={`${baseClass} hover:bg-green-100`}
        >
          <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </button>
      )}
    </div>
  );
}