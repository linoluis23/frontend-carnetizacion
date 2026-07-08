export function RolesFilters({ filtro, onFilterChange }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <input
        type="text"
        placeholder="Buscar por nombre..."
        value={filtro}
        onChange={(e) => onFilterChange(e.target.value)}
        className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
      />
    </div>
  );
}