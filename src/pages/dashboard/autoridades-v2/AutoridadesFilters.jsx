export function AutoriadesFilters({ filtros, estadosAutoridad, cargos, onChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 grid grid-cols-1 sm:grid-cols-4 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Estado</label>
        <select name="estado" value={filtros.estado} onChange={onChange}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3">
          <option value="">Todos</option>
          {Object.entries(estadosAutoridad).map(([cod, desc]) => (
            <option key={cod} value={cod}>{desc}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Cargo</label>
        <select name="cargo_id" value={filtros.cargo_id} onChange={onChange}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3">
          <option value="">Todos</option>
          {cargos.map(c => (
            <option key={c.id} value={c.id}>{c.descripcion}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Departamento</label>
        <input name="cod_dep" value={filtros.cod_dep} onChange={onChange}
          placeholder="Código depto." className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3" />
      </div>
<div>
        <label className="block text-sm font-medium text-gray-700">Nombre / CI</label>
        <input name="nombres" value={filtros.nombres} onChange={onChange}
          placeholder="Buscar persona..." className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3" />
</div>
    </div>
  );
}