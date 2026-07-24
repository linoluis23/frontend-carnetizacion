import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usuariosService } from '../services/usuarios.service';
import { usePermisos } from '../hooks/usePermisos';

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [fechaHora, setFechaHora] = useState(new Date());
  const { tienePermiso } = usePermisos();


  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  useEffect(() => {
    const cargarFoto = async () => {
      try {
        const { data } = await usuariosService.obtenerFotoPropia();
        if (data?.datos?.foto) {
          setFotoPerfil(data.datos.foto);
        }
      } catch (error) {
        console.warn('No se pudo cargar la foto de perfil', error);
      }
    };
    cargarFoto();
  }, []);

  useEffect(() => {
  const timer = setInterval(() => setFechaHora(new Date()), 60000); // cada minuto
  return () => clearInterval(timer);
}, []);

  const navItems = [
    {
      to: '/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      label: 'Inicio',
      end: true,
    },
    {
      to: '/dashboard/usuarios',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      label: 'Usuarios', show: tienePermiso('usuarios')
    },
    {
      to: '/dashboard/roles', 
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      label: 'Roles', show: tienePermiso('roles')
    },


{
      to: '/dashboard/permisos',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      label: 'Permisos',
      show: tienePermiso('permisos.listar')
    },

    {
      to: '/dashboard/comunidades',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      label: 'Comunidades', show: tienePermiso('comunidades')
    },
    {
      to: '/dashboard/usuarios-roles',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      label: 'Usuarios Roles', show: tienePermiso('usuarios_roles')
    },
{
  to: '/dashboard/personas',
  icon: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  label: 'Personas Socios', show: tienePermiso('personas')
},

{
  to: '/dashboard/autoridades',
  icon: (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
    </svg>
    ),
  label: 'Autoridades', show: tienePermiso('autoridades')
},

{
  to: '/dashboard/programaciones',
   icon: (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z" />
    </svg>
    ),
  label: 'Programaciones', show: tienePermiso('programaciones')
},
{ to: '/dashboard/solicitudes', 
  label: 'Solicitudes',
   icon: (<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
    </svg>), show: tienePermiso('solicitudes:ver') 
  }



  ].filter(item => item.show);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar móvil overlay */}
      {sidebarOpen && !sidebarCollapsed && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar (se oculta completamente si está colapsado) */}
      {!sidebarCollapsed && (
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-64 bg-green-900 text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex items-center justify-between p-4 border-b border-green-800">
            <div>
              <h2 className="text-xl font-bold">LLINUX2.0</h2>
              <p className="text-green-300 text-xs">Panel de Gestión</p>
            </div>
            <button
              className="lg:hidden text-green-300 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              ✕
            </button>
          </div>
          <nav className="mt-4 space-y-1 px-3">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-green-700 text-white font-semibold'
                      : 'text-green-100 hover:bg-green-800 hover:text-white'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="absolute bottom-0 left-0 w-full p-4 border-t border-green-800">
            <div className="flex items-center space-x-3 text-green-200">
              {fotoPerfil ? (
                <img
                  src={fotoPerfil}
                  alt="Foto de perfil"
                  className="w-8 h-8 rounded-full object-cover border border-green-500"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center text-sm font-bold">
                  {usuario?.nombres?.charAt(0)}
                  {usuario?.primer_apellido?.charAt(0)}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {usuario?.nombres} {usuario?.primer_apellido}
                </p>
                <p className="text-xs text-green-400 truncate">{usuario?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="text-green-400 hover:text-white p-1 rounded"
                title="Cerrar sesión"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow-sm p-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Botón de colapso/expandir sidebar (siempre visible) */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="text-gray-600 hover:text-gray-900"
              title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

             <button
              onClick={() => navigate('/dashboard')}
              className="text-red-600 hover:text-red-900"
              title="Ir al Dashboard"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </button>

            {/* Botón de menú móvil (solo visible cuando el sidebar está colapsado y en móvil) */}
            <button
              className="lg:hidden text-gray-600 hover:text-gray-900"
              onClick={() => setSidebarOpen(true)}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
               {/* muestar usuario nombre cabecera */}
            <span className="text-sm text-gray-600 hidden sm:block">
              {usuario?.nombres} {usuario?.primer_apellido} {usuario?.segundo_apellido}
            </span>
             </div>
                <span className="text-sm text-blue-9500 ml-auto whitespace-nowrap">
    {fechaHora.toLocaleString('es-BO', {
      timeZone: 'America/La_Paz',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })}
  </span>
            
         

           {/* Botón de menú móvil (solo visible cuando el sidebar está colapsado y en móvil) */}
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          
            <Outlet />
         
        </main>
      </div>
    </div>
  );
}