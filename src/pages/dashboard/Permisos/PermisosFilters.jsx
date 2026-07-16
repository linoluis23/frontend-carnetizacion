export function PermisosFilters({ filtro, onFilterChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Buscar</label>
        <input
          type="text"
          placeholder="Nombre o código..."
          value={filtro}
          onChange={(e) => onFilterChange(e.target.value)}
          className="mt-1 block w-full border border-gray-300 rounded-md py-2 px-3"
        />
      </div>
    </div>
  );
}