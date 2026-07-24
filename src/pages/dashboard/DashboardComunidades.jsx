// src/pages/dashboard/DashboardComunidades.jsx
import { useState, useEffect } from 'react';
import { estadisticasService } from '../../services/estadisticas.service';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6'];

export function DashboardComunidades() {
  const [regionales, setRegionales] = useState([]);
  const [comunidades, setComunidades] = useState([]);
  const [selectedRegional, setSelectedRegional] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const cargarRegionales = async () => {
      try {
        const { data } = await estadisticasService.obtenerTodasRegionales();
        setRegionales(data.datos || []);
        if (data.datos?.length > 0) {
          setSelectedRegional(data.datos[0].cod_reg);
        }
      } catch (error) {
        console.error('Error cargando regionales', error);
      }
    };
    cargarRegionales();
  }, []);

  useEffect(() => {
    if (!selectedRegional) return;
    const cargarComunidades = async () => {
      setLoading(true);
      try {
        const { data } = await estadisticasService.obtenerComunidadesPorRegional(selectedRegional);
        setComunidades(data.datos || []);
      } catch (error) {
        console.error('Error cargando comunidades', error);
        setComunidades([]);
      } finally {
        setLoading(false);
      }
    };
    cargarComunidades();
  }, [selectedRegional]);

  // Datos para gráfico de torta (distribución de solicitudes por comunidad)
  const datosPie = comunidades.map(c => ({
    name: c.comunidad,
    value: c.total_solicitudes,
  }));

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-800">Distribución por Regional y Comunidades</h2>
        <div className="mt-2 md:mt-0">
          <label className="mr-2 text-sm text-gray-600">Seleccionar Regional:</label>
          <select
            value={selectedRegional}
            onChange={(e) => setSelectedRegional(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-emerald-500 focus:border-emerald-500"
          >
            {regionales.map((reg) => (
              <option key={reg.cod_reg} value={reg.cod_reg}>
                {reg.descripcion}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Cargando comunidades...</div>
      ) : comunidades.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No hay comunidades registradas en esta regional.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfico de barras: Personas y Solicitudes por comunidad */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Personas y Solicitudes por Comunidad</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={comunidades} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="comunidad" type="category" width={80} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="total_personas" fill="#3b82f6" name="Personas" />
                <Bar dataKey="total_solicitudes" fill="#f59e0b" name="Solicitudes" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Gráfico de torta: Distribución de solicitudes */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Distribución de Solicitudes</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={datosPie}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {datosPie.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tabla de detalle (opcional) */}
      {comunidades.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Comunidad</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Personas</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Total Solicitudes</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Pendientes</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Aprobadas</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Emitidas</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Rechazadas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {comunidades.map((com, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{com.comunidad}</td>
                  <td className="px-4 py-2 text-center">{com.total_personas}</td>
                  <td className="px-4 py-2 text-center">{com.total_solicitudes}</td>
                  <td className="px-4 py-2 text-center text-yellow-600">{com.pendientes}</td>
                  <td className="px-4 py-2 text-center text-green-600">{com.aprobadas}</td>
                  <td className="px-4 py-2 text-center text-blue-600">{com.emitidas}</td>
                  <td className="px-4 py-2 text-center text-red-600">{com.rechazadas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}