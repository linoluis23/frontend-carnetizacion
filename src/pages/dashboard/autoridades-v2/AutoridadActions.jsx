export function AutoridadActions({ autoridad, onEditar, onAccion, onGenerarCertificado, onDescargarCertificado, onImportarCertificado , onRevocarCertificado  }) {
  const baseClass = "p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110 focus:outline-none";
  const iconClass = "w-4 h-4";
  const isEli = autoridad.estado === 'ELI';
  const tieneCertificado = autoridad.tiene_certificado || false;

  return (
    <div className="flex items-center space-x-1">
     

      {!isEli && autoridad.estado !== 'ACT' && (
        <button onClick={() => onAccion('activar', autoridad)} title="Activar" className={`${baseClass} hover:bg-green-100`}>
          <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}
      {autoridad.estado === 'ACT' && (
        <button onClick={() => onAccion('inactivar', autoridad)} title="Inactivar" className={`${baseClass} hover:bg-yellow-100`}>
          <svg className={`${iconClass} text-yellow-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}
      {autoridad.estado === 'ACT' && (
        <button onClick={() => onAccion('suspender', autoridad)} title="Suspender" className={`${baseClass} hover:bg-yellow-100`}>
          <svg className={`${iconClass} text-yellow-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </button>
      )}
      {!isEli && (
        <button onClick={() => onEditar(autoridad)} title="Editar" className={`${baseClass} hover:bg-indigo-100`}>
          <svg className={`${iconClass} text-indigo-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      )}
      {!isEli && (
        <button onClick={() => onAccion('eliminar', autoridad)} title="Eliminar" className={`${baseClass} hover:bg-red-100`}>
          <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
      {!isEli && !tieneCertificado && onGenerarCertificado && (
        <button
          onClick={() => onGenerarCertificado(autoridad)}
          title="Generar certificado"
          className={`${baseClass} hover:bg-purple-100`}
        >
          <svg className={`${iconClass} text-purple-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </button>
      )}

         {!isEli && tieneCertificado && onDescargarCertificado && (
        <button
          onClick={() => onDescargarCertificado(autoridad)}
          title="Descargar certificado (.p12)"
          className={`${baseClass} hover:bg-amber-100`}
        >
          <svg className={`${iconClass} text-amber-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}

        {/* Botón Revocar (solo si tiene certificado) */}
       {!isEli && tieneCertificado && onRevocarCertificado && (
        <button
          onClick={() => onRevocarCertificado(autoridad)}
          title="Revocar certificado"
          className={`${baseClass} hover:bg-red-100`}
        >
          <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </button>
      )}
  {!isEli && !autoridad.tiene_certificado && onImportarCertificado && (
        <button
          onClick={() => onImportarCertificado(autoridad)}
          title="Importar certificado (cargar archivo PEM)"
          className={`${baseClass} hover:bg-amber-100`}
        >
          <svg className={`${iconClass} text-amber-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </button>
      )}
    </div>
  );
}