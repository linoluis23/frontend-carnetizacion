import {  usePermisos } from "../../../hooks/usePermisos";


export function UsuarioActions({ usuario, onAction, onEditar, onActivarRol, onDesactivarRol, onVerFoto }) {

  const { tienePermiso } = usePermisos();
  const baseClass = "p-1.5 rounded-full transition-all duration-200 hover:shadow-md hover:scale-110 focus:outline-none";
  const iconClass = "w-4 h-4";

  const botones = [
    {
      show: usuario.estado_usuario !== 'ACT' && tienePermiso('usuarios:activar'),
      title: 'Activar usuario',
      onClick: () => onAction('activar', usuario),
      icon: (
        <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      hoverColor: 'hover:bg-green-100',
    },
    {
      show: usuario.estado_usuario === 'ACT' && tienePermiso('usuarios:inactivar'),
      title: 'Inactivar usuario',
      onClick: () => onAction('inactivar', usuario),
      icon: (
        <svg className={`${iconClass} text-yellow-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      hoverColor: 'hover:bg-yellow-100',
    },
    {
      show: tienePermiso('usuarios:bloquear'),     
      title: 'Bloquear usuario',
      onClick: () => onAction('bloquear', usuario),
      icon: (
        <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      hoverColor: 'hover:bg-red-100',
    },
    {
      show: tienePermiso('usuarios:resetear contraseña'),
      title: 'Resetear contraseña',
      onClick: () => onAction('resetPassword', usuario),
      icon: (
        <svg className={`${iconClass} text-blue-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      ),
      hoverColor: 'hover:bg-blue-100',
    },
    {
      show: tienePermiso('usuarios:editar'),
      title: 'Editar usuario',
      onClick: () => onEditar(usuario),
      icon: (
        <svg className={`${iconClass} text-indigo-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      hoverColor: 'hover:bg-indigo-100',
    },
    {
      show: tienePermiso('usuarios:eliminar'),
      title: 'Eliminar usuario',
      onClick: () => onAction('eliminar', usuario),
      icon: (
        <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      ),
      hoverColor: 'hover:bg-red-100',
    },
    {
      show: !usuario.rol_id && tienePermiso('usuarios:activar rol') && tienePermiso('roles:asignar'),
      title: 'Activar rol',
      onClick: () => onActivarRol(usuario),
      icon: (
        <svg className={`${iconClass} text-green-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      ),
      hoverColor: 'hover:bg-green-100',
    },
    {
      show: !!usuario.rol_id && tienePermiso('usuarios:desactivar rol') && tienePermiso('roles:desactivar'),
      title: 'Desactivar rol',
      onClick: () => onDesactivarRol(usuario),
      icon: (
        <svg className={`${iconClass} text-red-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
      hoverColor: 'hover:bg-red-100',
    },
    {
      show: tienePermiso('usuarios:ver_foto'),
      title: 'Foto del usuario',
      onClick: () => onVerFoto(usuario),
      icon: (
        <svg className={`${iconClass} text-gray-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      hoverColor: 'hover:bg-gray-100',
    },
  ];

  return (
    <div className="flex items-center space-x-1">
      {botones.filter(b => b.show).map((boton, idx) => (
        <button
          key={idx}
          onClick={boton.onClick}
          title={boton.title}
          className={`${baseClass} ${boton.hoverColor}`}
        >
          {boton.icon}
        </button>
      ))}
    </div>
  );
}