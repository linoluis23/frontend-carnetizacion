export function UsuariosFilters({ filtros, estadosUsuario, onFilterChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Estado</label>
          <select
            name="estado"
            value={filtros.estado}
            onChange={onFilterChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-1 px-3 border"
          >
            <option value="">Todos</option>
            {Object.entries(estadosUsuario).map(([codigo, descripcion]) => (
              <option key={codigo} value={codigo}>{descripcion}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input
            name="nombres"
            value={filtros.nombres}
            onChange={onFilterChange}
            placeholder="Buscar..."
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-1 px-3 border"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Email</label>
          <input
            name="email"
            value={filtros.email}
            onChange={onFilterChange}
            placeholder="Buscar..."
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm py-1 px-3 border"
          />
        </div>
      </div>
    </div>
  );
}