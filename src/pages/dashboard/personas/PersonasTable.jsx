import { PersonaActions } from './PersonaActions';

export function PersonasTable({ personas, loading, estados, orden, onOrdenChange, renderOrdenIcon, onEditar, onAccion, onVerFoto, onVerHistorial  }) {
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">#</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Foto</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => onOrdenChange('primer_apellido')}>
              <div className="flex items-center">Apellidos{renderOrdenIcon('primer_apellido')}</div>
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer select-none" onClick={() => onOrdenChange('nombres')}>
              <div className="flex items-center">Nombres{renderOrdenIcon('nombres')}</div>
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cód. Persona</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cód. Socio</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Documento</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Comunidad</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={10} className="text-center py-4">Cargando...</td></tr>
          ) : personas.length === 0 ? (
            <tr><td colSpan={10} className="text-center py-4 text-gray-500">No se encontraron personas</td></tr>
          ) : (
            personas.map((persona, index) => (
              <tr key={persona.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{index + 1}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {persona.foto ? (
                    <img src={persona.foto} alt="Foto" className="h-10 w-10 rounded-full object-cover border border-gray-300 cursor-pointer" onClick={() => onVerFoto(persona)} />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs font-bold">
                      {persona.nombres?.charAt(0)}{persona.primer_apellido?.charAt(0)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{persona.primer_apellido} {persona.segundo_apellido}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">{persona.nombres}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{persona.cod_persona}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{persona.cod_socio}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{persona.tipo_documento} {persona.documento_identidad} {persona.cod_complementario && `(${persona.cod_complementario})`}</td>
                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{persona.comunidad_descripcion || `Cód. ${persona.cod_com}`}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    persona.estado === 'ACT' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {estados[persona.estado] || persona.estado}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-sm">
                  <PersonaActions persona={persona} onEditar={onEditar} onAccion={onAccion} onVerFoto={onVerFoto} onVerHistorial={onVerHistorial} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}