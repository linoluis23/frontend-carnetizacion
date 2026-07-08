export function PersonasFilters({ filtros, provinciasFiltro, regionalesFiltro, comunidadesFiltro, estados, onFilterChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Provincia</label>
          <select name="cod_prov" value={filtros.cod_prov} onChange={onFilterChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            <option value="">Todas</option>
            {provinciasFiltro.map(prov => (
              <option key={prov.id} value={prov.cod_prov}>{prov.descripcion}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Regional</label>
          <select name="cod_reg" value={filtros.cod_reg} onChange={onFilterChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            <option value="">Todas</option>
            {regionalesFiltro.map(reg => (
              <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Comunidad</label>
          <select name="cod_com" value={filtros.cod_com} onChange={onFilterChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            <option value="">Todas</option>
            {comunidadesFiltro.map(com => (
              <option key={com.id} value={com.cod_com}>{com.descripcion}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Estado</label>
          <select name="estado" value={filtros.estado} onChange={onFilterChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3">
            <option value="">Todos</option>
            {Object.entries(estados).map(([codigo, descripcion]) => (
              <option key={codigo} value={codigo}>{descripcion}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input name="nombres" value={filtros.nombres} onChange={onFilterChange} placeholder="Buscar..." className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
        </div>
      </div>
    </div>
  );
}