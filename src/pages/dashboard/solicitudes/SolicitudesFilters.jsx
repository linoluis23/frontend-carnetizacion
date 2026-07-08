export function SolicitudesFilters({ filtros, estadosSolicitud, regionales, comunidades, onFilterChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Regional */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Regional</label>
        <select
          name="cod_reg"
          value={filtros.cod_reg}
          onChange={onFilterChange}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
        >
          <option value="">Todas</option>
          {regionales.map(reg => (
            <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
          ))}
        </select>
      </div>

      {/* Comunidad */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Comunidad</label>
        <select
          name="cod_com"
          value={filtros.cod_com}
          onChange={onFilterChange}
          disabled={!filtros.cod_reg}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3 disabled:bg-gray-100"
        >
          <option value="">Todas</option>
          {comunidades.map(com => (
            <option key={com.id} value={com.cod_com}>{com.descripcion}</option>
          ))}
        </select>
      </div>

      {/* Búsqueda */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Buscar (socio / doc / nombre)</label>
        <input
          type="text"
          name="q"
          value={filtros.q}
          onChange={onFilterChange}
          placeholder="Código o documento..."
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
        />
      </div>

      {/* Estado */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Estado</label>
        <select
          name="estado_solicitud"
          value={filtros.estado_solicitud}
          onChange={onFilterChange}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
        >
          <option value="">Todos</option>
          {Object.entries(estadosSolicitud).map(([cod, desc]) => (
            <option key={cod} value={cod}>{desc}</option>
          ))}
        </select>
      </div>
    </div>
  );
}