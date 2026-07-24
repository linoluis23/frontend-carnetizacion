// src/pages/dashboard/DashboardHome.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { estadisticasService } from '../../services/estadisticas.service';
import { DashboardComunidades } from './DashboardComunidades';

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
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';

const COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6'];

export function DashboardHome() {
  const { usuario } = useAuth();
  const [metricas, setMetricas] = useState({
    usuarios_activos: 0,
    roles_activos: 0,
    comunidades_activas: 0,
  });
  const [ultimosUsuarios, setUltimosUsuarios] = useState([]);
  const [estadisticasSolicitudes, setEstadisticasSolicitudes] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [dashboardRes, solicitudesRes] = await Promise.all([
          estadisticasService.obtenerDashboard(),
          estadisticasService.obtenerEstadisticasSolicitudes(),
        ]);

        const dashboardData = dashboardRes.data.datos;
        setMetricas({
          usuarios_activos: dashboardData.usuarios_activos,
          roles_activos: dashboardData.roles_activos,
          comunidades_activas: dashboardData.comunidades_activas,
        });
        setUltimosUsuarios(dashboardData.ultimos_usuarios || []);
        setEstadisticasSolicitudes(solicitudesRes.data.datos);
      } catch (err) {
        setError(err.response?.data?.mensaje || 'Error al cargar estadísticas');
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Cargando estadísticas...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  const totales = estadisticasSolicitudes?.totalesPorEstado || {};
  const totalSolicitudes = Object.values(totales).reduce((a, b) => a + b, 0);

  // Datos para gráfico de estados
  const datosEstados = Object.entries(totales).map(([estado, total]) => ({
    estado: estado === 'PEN' ? 'Pendientes' :
            estado === 'APR' ? 'Aprobadas' :
            estado === 'EMI' ? 'Emitidas' :
            estado === 'REC' ? 'Rechazadas' : estado,
    total,
    color: estado === 'PEN' ? '#f59e0b' :
           estado === 'APR' ? '#10b981' :
           estado === 'EMI' ? '#3b82f6' :
           '#ef4444',
  }));

  // Datos para gráfico de solicitudes por regional
  const datosRegional = estadisticasSolicitudes?.solicitudesPorRegional?.map(reg => ({
    regional: reg.regional,
    total: reg.total_solicitudes,
    pendientes: reg.pendientes,
    aprobadas: reg.aprobadas,
    emitidas: reg.emitidas,
    rechazadas: reg.rechazadas,
    personas: reg.total_personas,
  })) || [];

  // Datos para distribución de personas por nivel
  const datosPersonas = estadisticasSolicitudes?.personasPorGeografia?.reduce((acc, item) => {
    const nivel = item.nivel;
    if (!acc[nivel]) acc[nivel] = { nivel, total: 0 };
    acc[nivel].total += item.total_personas;
    return acc;
  }, {}) || {};
  const datosPersonasChart = Object.values(datosPersonas);

  // Calcular tasas de aprobación y emisión
  const tasaAprobacion = totalSolicitudes > 0 ? Math.round((totales.APR || 0) / totalSolicitudes * 100) : 0;
  const tasaEmision = totalSolicitudes > 0 ? Math.round((totales.EMI || 0) / totalSolicitudes * 100) : 0;

  // Tarjetas principales
  const tarjetas = [
    {
      titulo: 'Usuarios Activos',
      valor: metricas.usuarios_activos,
      icono: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      color: 'bg-blue-500',
    },
    {
      titulo: 'Comunidades',
      valor: metricas.comunidades_activas,
      icono: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      color: 'bg-amber-500',
    },
    {
      titulo: 'Solicitudes Totales',
      valor: totalSolicitudes,
      icono: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      color: 'bg-indigo-500',
    },
    {
      titulo: 'Tasa Aprobación',
      valor: `${tasaAprobacion}%`,
      icono: (
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-emerald-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Panel de Control Ejecutivo</h1>
        <p className="text-gray-600">Resumen general del sistema y carnetización</p>
      </div>

      {/* Tarjetas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {tarjetas.map((card, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl shadow-md p-6 flex items-center space-x-4 hover:shadow-lg transition"
          >
            <div className={`p-3 rounded-full ${card.color} text-white`}>
              {card.icono}
            </div>
            <div>
              <p className="text-sm text-gray-500 uppercase">{card.titulo}</p>
              <p className="text-2xl font-bold text-gray-800">{card.valor}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de pastel - Estados de solicitudes */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Distribución de Solicitudes</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={datosEstados}
                cx="50%"
                cy="50%"
                labelLine={true}
                label={({ estado, total }) => `${estado}: ${total}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="total"
              >
                {datosEstados.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de barras - Solicitudes por Regional */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Solicitudes por Regional</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={datosRegional}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="regional" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total" fill="#3b82f6" name="Total" />
              <Bar dataKey="pendientes" fill="#f59e0b" name="Pendientes" />
              <Bar dataKey="aprobadas" fill="#10b981" name="Aprobadas" />
              <Bar dataKey="emitidas" fill="#8b5cf6" name="Emitidas" />
              <Bar dataKey="rechazadas" fill="#ef4444" name="Rechazadas" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Segunda fila de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de barras - Personas por nivel */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Distribución de Personas por Nivel</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart layout="vertical" data={datosPersonasChart}>
              <XAxis type="number" />
              <YAxis dataKey="nivel" type="category" />
              <Tooltip />
              <Bar dataKey="total" fill="#8b5cf6" name="Personas" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Evolución temporal (simulada con datos de ejemplo si no hay históricos) */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Tendencias</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart
              data={datosRegional.map((reg, idx) => ({
                name: reg.regional,
                solicitudes: reg.total,
                aprobadas: reg.aprobadas,
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="solicitudes" stroke="#3b82f6" fill="#93c5fd" name="Solicitudes" />
              <Area type="monotone" dataKey="aprobadas" stroke="#10b981" fill="#6ee7b7" name="Aprobadas" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6">
  <DashboardComunidades />
</div>

      {/* Tabla de solicitudes por regional (detalle) */}
      {estadisticasSolicitudes?.solicitudesPorRegional?.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6 overflow-hidden">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Detalle de Solicitudes por Regional</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Regional</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Personas</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Pendientes</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Aprobadas</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Emitidas</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Rechazadas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {estadisticasSolicitudes.solicitudesPorRegional.map((reg, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{reg.regional}</td>
                    <td className="px-4 py-2 text-center">{reg.total_personas}</td>
                    <td className="px-4 py-2 text-center">{reg.total_solicitudes}</td>
                    <td className="px-4 py-2 text-center text-yellow-600">{reg.pendientes}</td>
                    <td className="px-4 py-2 text-center text-green-600">{reg.aprobadas}</td>
                    <td className="px-4 py-2 text-center text-blue-600">{reg.emitidas}</td>
                    <td className="px-4 py-2 text-center text-red-600">{reg.rechazadas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}