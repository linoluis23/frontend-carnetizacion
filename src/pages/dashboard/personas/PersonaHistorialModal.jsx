import { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { personaService } from '../../../services/persona.service';

export function PersonaHistorialModal({ isOpen, persona, onClose }) {
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(5); // 5, 10, 'todos'

  useEffect(() => {
    if (isOpen && persona) {
      setLoading(true);
      personaService.obtenerHistorial(persona.id)
        .then(res => {
          setHistorial(res.data.datos || []);
          setPagina(1); // reiniciar a página 1 al cargar nuevo historial
        })
        .catch(() => setHistorial([]))
        .finally(() => setLoading(false));
    }
  }, [isOpen, persona]);

  // Lógica de paginación
  const total = historial.length;
  const totalPaginas = porPagina === 'todos' ? 1 : Math.ceil(total / porPagina);
  const historialPaginado = porPagina === 'todos'
    ? historial
    : historial.slice((pagina - 1) * porPagina, pagina * porPagina);

  const irAPagina = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPagina(nuevaPagina);
  };

  const cambiarPorPagina = (e) => {
    const valor = e.target.value;
    setPorPagina(valor === 'todos' ? 'todos' : parseInt(valor));
    setPagina(1);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Historial de cambios - ${persona?.nombres} ${persona?.primer_apellido} ${persona?.segundo_apellido}`} size="max-w-4xl">
      <div className="space-y-4">
        {loading ? (
          <p className="text-center text-gray-500">Cargando historial...</p>
        ) : historial.length === 0 ? (
          <p className="text-center text-gray-500">No se han registrado cambios.</p>
        ) : (
          <>
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-2 py-1 text-left">Fecha</th>
                  <th className="px-2 py-1 text-left">Usuario</th>
                  <th className="px-2 py-1 text-left">Campo</th>
                  <th className="px-2 py-1 text-left">Valor anterior</th>
                  <th className="px-2 py-1 text-left">Valor nuevo</th>
                </tr>
              </thead>
              <tbody>
                {historialPaginado.map((entry, idx) => (
                  <tr key={idx} className="border-t">
                    <td className="px-2 py-1 whitespace-nowrap">{new Date(entry.fecha_modificacion).toLocaleString()}</td>
                    <td className="px-2 py-1 whitespace-nowrap">{entry.usuario_modificacion}</td>
                    <td className="px-2 py-1">{entry.campo}</td>
                    <td className="px-2 py-1">{entry.valor_anterior || '-'}</td>
                    <td className="px-2 py-1">{entry.valor_nuevo || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Controles de paginación */}
            <div className="flex flex-col sm:flex-row justify-between items-center pt-2 border-t">
              <div className="flex items-center space-x-2 mb-2 sm:mb-0">
                <span className="text-sm text-gray-600">Mostrar</span>
                <select
                  value={porPagina}
                  onChange={cambiarPorPagina}
                  className="border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value="todos">Todos</option>
                </select>
                <span className="text-sm text-gray-600">registros</span>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => irAPagina(pagina - 1)}
                  disabled={pagina === 1}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
                >
                  Anterior
                </button>
                {porPagina !== 'todos' && Array.from({ length: totalPaginas }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => irAPagina(p)}
                    className={`px-3 py-1 border rounded-md text-sm ${
                      p === pagina ? 'bg-emerald-600 text-white' : 'border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => irAPagina(pagina + 1)}
                  disabled={pagina === totalPaginas || porPagina === 'todos'}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}