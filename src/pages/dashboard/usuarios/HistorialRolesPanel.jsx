export function HistorialRolesPanel({ historial }) {
  if (!historial) return null;
  if (historial.cargando) return <div className="text-center py-2 text-gray-500">Cargando historial...</div>;
  if (historial.historial.length === 0) return <div className="text-center py-2 text-gray-500">No hay historial de roles</div>;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold text-gray-700">Historial de Roles</h4>
      <table className="min-w-full text-xs">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-2 py-1 text-left">Rol</th>
            <th className="px-2 py-1 text-left">Estado</th>
            <th className="px-2 py-1 text-left">Fecha Desde</th>
            <th className="px-2 py-1 text-left">Fecha Hasta</th>
          </tr>
        </thead>
        <tbody>
          {historial.historial.map(asig => (
            <tr key={asig.id} className="border-t">
              <td className="px-2 py-1">{asig.rol_nombre}</td>
              <td className="px-2 py-1">
                <span className={`px-1 py-0.5 rounded text-xs ${
                  asig.estado_usuario_rol === 'ACT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {asig.estado_usuario_rol === 'ACT' ? 'Activo' : 'Inactivo'}
                </span>
              </td>
              <td className="px-2 py-1">{asig.fecha_desde ? new Date(asig.fecha_desde).toLocaleDateString() : '—'}</td>
              <td className="px-2 py-1">{asig.fecha_hasta ? new Date(asig.fecha_hasta).toLocaleDateString() : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}