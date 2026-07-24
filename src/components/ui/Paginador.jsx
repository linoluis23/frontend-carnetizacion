export function Paginador({
  paginaActual,
  totalPaginas,
  registrosPorPagina,
  onPaginaChange,
  onRegistrosPorPaginaChange,
}) {
  // Función para generar el rango de páginas a mostrar
  const getRangoPaginas = () => {
    const maxVisible = 10;
    const mitad = Math.floor(maxVisible / 2);
    let inicio = Math.max(1, paginaActual - mitad);
    let fin = Math.min(totalPaginas, inicio + maxVisible - 1);
    if (fin - inicio + 1 < maxVisible) {
      inicio = Math.max(1, fin - maxVisible + 1);
    }
    return { inicio, fin };
  };

  const { inicio, fin } = getRangoPaginas();
  const mostrarPaginacion = registrosPorPagina !== 'todos' && totalPaginas > 1;

  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row justify-between items-center">
      <div className="flex items-center space-x-2 mb-2 sm:mb-0">
        <span className="text-sm text-gray-600">Mostrar</span>
        <select
          value={registrosPorPagina === 'todos' ? 'todos' : registrosPorPagina}
          onChange={onRegistrosPorPaginaChange}
          className="border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value="todos">Todos</option>
        </select>
        <span className="text-sm text-gray-600">registros</span>
      </div>

      {mostrarPaginacion && (
        <div className="flex items-center space-x-1 flex-wrap">
          {/* Botón Anterior */}
          <button
            onClick={() => onPaginaChange(paginaActual - 1)}
            disabled={paginaActual === 1}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
          >
            Anterior
          </button>

          {/* Primera página y puntos suspensivos al inicio */}
          {inicio > 1 && (
            <>
              <button
                onClick={() => onPaginaChange(1)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-100"
              >
                1
              </button>
              {inicio > 2 && <span className="px-1">…</span>}
            </>
          )}

          {/* Páginas del rango */}
          {Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i).map((pagina) => (
            <button
              key={pagina}
              onClick={() => onPaginaChange(pagina)}
              className={`px-3 py-1 border rounded-md text-sm ${
                pagina === paginaActual
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-gray-300 hover:bg-gray-100'
              }`}
            >
              {pagina}
            </button>
          ))}

          {/* Última página y puntos suspensivos al final */}
          {fin < totalPaginas && (
            <>
              {fin < totalPaginas - 1 && <span className="px-1">…</span>}
              <button
                onClick={() => onPaginaChange(totalPaginas)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm hover:bg-gray-100"
              >
                {totalPaginas}
              </button>
            </>
          )}

          {/* Botón Siguiente */}
          <button
            onClick={() => onPaginaChange(paginaActual + 1)}
            disabled={paginaActual === totalPaginas}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}