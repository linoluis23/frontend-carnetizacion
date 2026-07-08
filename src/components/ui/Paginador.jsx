export function Paginador({
  paginaActual,
  totalPaginas,
  registrosPorPagina,
  onPaginaChange,
  onRegistrosPorPaginaChange,
}) {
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
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onPaginaChange(paginaActual - 1)}
          disabled={paginaActual === 1}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
        >
          Anterior
        </button>
        {registrosPorPagina !== 'todos' &&
          Array.from({ length: totalPaginas }, (_, i) => i + 1).map((pagina) => (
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
        <button
          onClick={() => onPaginaChange(paginaActual + 1)}
          disabled={paginaActual === totalPaginas || registrosPorPagina === 'todos'}
          className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}