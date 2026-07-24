// src/pages/dashboard/solicitudes/SolicitudesActions.jsx
import { useState } from 'react';
import { FirmarSolicitudModal } from './FirmarSolicitudModal';
import { useToast } from '../../../hooks/useToast';

export function SolicitudesActions({
  solicitud,
  onAccion,
  onEmitir,
  onVerCarnet,
  onRefresh,
  onVerificarFirma,
  onEditar,
  onPrevisualizar,
}) {
  const [modalFirma, setModalFirma] = useState(null);
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const { showToast } = useToast();

  const firmaCompletada = (nivel) => solicitud[`firma_${nivel}_id`];
  const tieneTresFirmas = () => firmaCompletada('comunal') && firmaCompletada('regional') && firmaCompletada('departamental');
  const esPendiente = solicitud.estado_solicitud === 'PEN';

  const handleFirmar = (tipoFirma) => {
    setSolicitudSeleccionada(solicitud);
    setModalFirma({ tipoFirma });
  };

  const handleSuccess = (mensaje) => {
    showToast(mensaje, 'success');
    if (onRefresh) onRefresh();
  };

  const handleError = (mensaje) => {
    showToast(mensaje, 'error');
  };

  return (
    <>
      <div className="flex flex-wrap gap-1">
        {/* Editar */}
        {esPendiente && !firmaCompletada('comunal') && !firmaCompletada('regional') && !firmaCompletada('departamental') && onEditar && (
          <button onClick={() => onEditar(solicitud)} className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200">
            Editar
          </button>
        )}

        {/* Firmas */}
        {esPendiente && (
          <>
            {!firmaCompletada('comunal') && (
              <button onClick={() => handleFirmar('comunal')} className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200">
                Firmar Comunal
              </button>
            )}
            {!firmaCompletada('regional') && (
              <button onClick={() => handleFirmar('regional')} className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200">
                Firmar Regional
              </button>
            )}
            {!firmaCompletada('departamental') && (
              <button onClick={() => handleFirmar('departamental')} className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200">
                Firmar Departamental
              </button>
            )}
            {tieneTresFirmas() && (
              <button onClick={() => onAccion('aprobar', solicitud)} className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200">
                Aprobar
              </button>
            )}
            <button onClick={() => onAccion('rechazar', solicitud)} className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200">
              Rechazar
            </button>
          </>
        )}

        {/* Emitir */}
        {solicitud.estado_solicitud === 'APR' && (
          <button onClick={() => onEmitir(solicitud.id)} className="px-2 py-1 text-xs bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200">
            Emitir Carnet
          </button>
        )}

        {/* Ver Carnet */}
        {solicitud.estado_solicitud === 'EMI' && (
          <button onClick={() => onVerCarnet(solicitud)} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
            Ver Carnet
          </button>
        )}

        {/* Reimprimir */}
        {solicitud.estado_solicitud === 'EMI' && solicitud.pdf_carnet && (
          <button onClick={() => onAccion('reimprimir', solicitud)} className="px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200">
            Reimprimir
          </button>
        )}

        {/* Verificar firma */}
        {(solicitud.firma_comunal_id || solicitud.firma_regional_id || solicitud.firma_departamental_id) && (
          <button onClick={() => onVerificarFirma(solicitud)} className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200">
            Verificar Firma
          </button>
        )}

        {/* Vista Preliminar */}
        {esPendiente && !firmaCompletada('comunal') && !firmaCompletada('regional') && !firmaCompletada('departamental') && onPrevisualizar && (
          <button onClick={() => onPrevisualizar(solicitud)} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200">
            Vista Preliminar
          </button>
        )}
      </div>

      {solicitudSeleccionada && (
        <FirmarSolicitudModal
          isOpen={!!modalFirma}
          onClose={() => {
            setModalFirma(null);
            setSolicitudSeleccionada(null);
          }}
          solicitud={solicitudSeleccionada}
          tipoFirma={modalFirma?.tipoFirma}
          onSuccess={handleSuccess}
          onError={handleError}
        />
      )}
    </>
  );
}