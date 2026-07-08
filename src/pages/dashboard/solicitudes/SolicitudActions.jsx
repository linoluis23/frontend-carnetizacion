export function SolicitudActions({ solicitud, onAccion }) {
  const baseClass = "p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110";
  const iconClass = "w-4 h-4";

  return (
    <div className="flex items-center space-x-1">
      {solicitud.estado_solicitud === 'PEN' && (
        <button
          onClick={() => onAccion('aprobar', solicitud)}
          title="Aprobar"
          className={`${baseClass} hover:bg-green-100`}
        >
          <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </button>
      )}
      {solicitud.estado_solicitud === 'PEN' && (
        <button
          onClick={() => onAccion('rechazar', solicitud)}
          title="Rechazar"
          className={`${baseClass} hover:bg-red-100`}
        >
          <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      {solicitud.estado_solicitud === 'APR' && (
        <button
          onClick={() => onAccion('emitir', solicitud)}
          title="Emitir"
          className={`${baseClass} hover:bg-blue-100`}
        >
          <svg className={`${iconClass} text-blue-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </button>
      )}
      {solicitud.estado_solicitud === 'EMI' && (
        <button
          onClick={() => onAccion('reimprimir', solicitud)}
          title="Reimprimir carnet"
          className={`${baseClass} hover:bg-purple-100`}
        >
          <svg className={`${iconClass} text-purple-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
        </button>
      )}
    </div>
  );
}