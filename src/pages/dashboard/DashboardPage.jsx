import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';

export function DashboardPage() {
  const { usuario } = useAuth();

  return (
    <DashboardLayout>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-800">Bienvenido, {usuario?.nombres}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-700">Usuarios activos</h2>
            <p className="text-4xl font-bold text-blue-900">1,234</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-700">Roles configurados</h2>
            <p className="text-4xl font-bold text-blue-900">8</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-700">Último acceso</h2>
            <p className="text-lg text-gray-600">{usuario?.ultimo_acceso ? new Date(usuario.ultimo_acceso).toLocaleString() : 'N/A'}</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
