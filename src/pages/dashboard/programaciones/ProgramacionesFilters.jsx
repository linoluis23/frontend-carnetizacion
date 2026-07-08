export function ProgramacionesFilters({ filtros, regionalesFiltro, estados, onFilterChange, onDepartamentoChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Estado</label>
        <select name="estado" value={filtros.estado} onChange={onFilterChange}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3">
          <option value="">Todos</option>
          {Object.entries(estados).map(([cod, desc]) => (
            <option key={cod} value={cod}>{desc}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Departamento</label>
        <select
          onChange={(e) => onDepartamentoChange(parseInt(e.target.value))}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
        >
          <option value="">Todos</option>
          {/* Aquí podrías cargar departamentos si lo deseas, similar a como en personas */}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Regional</label>
        <select name="cod_reg" value={filtros.cod_reg} onChange={onFilterChange}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3">
          <option value="">Todas</option>
          {regionalesFiltro.map(reg => (
            <option key={reg.id} value={reg.cod_reg}>{reg.descripcion}</option>
          ))}
        </select>
      </div>
    </div>
  );
}