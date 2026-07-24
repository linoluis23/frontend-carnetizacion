// src/pages/dashboard/autoridades/AutoridadesTable.jsx
import { formatearFecha } from '../../../utils/formatos';
import { AutoridadActions } from './AutoridadActions'; // <-- AGREGAR ESTA LÍNEA

export function AutoridadesTable({ autoridades, loading, estadosAutoridad, onEditar, onAccion, onGenerarCertificado, onDescargarCertificado, onRevocarCertificado }) {
    const getRowClassName = (estado) => {
    switch (estado) {
      case 'ACT':
        return 'hover:bg-gray-50';
      case 'INA':
        return 'bg-gray-100 hover:bg-gray-200';
      case 'SUS':
        return 'bg-yellow-50 hover:bg-yellow-100';
      case 'ELI':
        return 'bg-red-50 hover:bg-red-100 line-through text-gray-500';
      default:
        return 'hover:bg-gray-50';
    }
  };
  return (
    <div className="bg-white rounded-lg shadow overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Persona</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cargo</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ámbito</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vigencia</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Certificado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            <tr><td colSpan={7} className="text-center py-4">Cargando...</td></tr>
          ) : autoridades.length === 0 ? (
            <tr><td colSpan={7} className="text-center py-4 text-gray-500">No hay autoridades registradas</td></tr>
          ) : (
            autoridades.map(aut => {
              const certificadoEstado = aut.tiene_certificado ? 'Activo' : 'Sin certificado';
              const certificadoColor = aut.tiene_certificado ? 'text-green-600' : 'text-gray-400';
              const expiracion = aut.certificado_expiracion ? formatearFecha(aut.certificado_expiracion) : '—';

              return (
                <tr key={aut.id} className={getRowClassName(aut.estado)}>
                  {/* Columna Persona */}
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium">{aut.nombres} {aut.primer_apellido}</div>
                    <div className="text-xs text-gray-500">{aut.documento_identidad}</div>
                  </td>
                  {/* Columna Cargo con estilo mejorado */}
                  <td className="px-4 py-3 text-sm" title={aut.glosa || 'Sin glosa'}>
                    {aut.cargo_con_ambito ? (
                      (() => {
                        const match = aut.cargo_con_ambito.match(/^(.*?)\s*\((.+)\)$/);
                        if (match) {
                          const [, cargo, ambito] = match;
                          return (
                            <span>
                              <span className="font-medium text-gray-900">{cargo}</span>
                              <span className="text-gray-500 ml-1">({ambito})</span>
                            </span>
                          );
                        }
                        return <span className="font-medium text-gray-900">{aut.cargo_con_ambito}</span>;
                      })()
                    ) : (
                      <span className="font-medium text-gray-900">{aut.cargo_descripcion}</span>
                    )}
                  </td>
                  {/* Columna Ámbito */}
                  <td className="px-4 py-3 text-sm">
                    {aut.com_descripcion || aut.reg_descripcion || aut.dep_descripcion || '—'}
                  </td>
                  {/* Columna Vigencia */}
                  <td className="px-4 py-3 text-sm">
                    {formatearFecha(aut.fecha_inicio)} — {aut.fecha_fin ? formatearFecha(aut.fecha_fin) : 'Actualidad'}
                  </td>
                  {/* Columna Certificado */}
                  <td className="px-4 py-3 text-sm">
                    <div className="flex flex-col">
                      <span className={`font-medium ${certificadoColor}`}>{certificadoEstado}</span>
                      {aut.tiene_certificado && (
                        <span className="text-xs text-gray-500">Vence: {expiracion}</span>
                      )}
                    </div>
                  </td>
                  {/* Columna Estado */}
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      aut.estado === 'ACT' ? 'bg-green-100 text-green-800' :
                      aut.estado === 'INA' ? 'bg-gray-100 text-gray-800' :
                      aut.estado === 'SUS' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {estadosAutoridad[aut.estado] || aut.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <AutoridadActions
                      autoridad={aut}
                      onEditar={onEditar}
                      onAccion={onAccion}
                      onGenerarCertificado={onGenerarCertificado}
                      onDescargarCertificado={onDescargarCertificado}
                      onRevocarCertificado={onRevocarCertificado}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}