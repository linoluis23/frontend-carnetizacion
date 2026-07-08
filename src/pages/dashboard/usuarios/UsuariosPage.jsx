import React, { useState, useEffect, useCallback, useRef } from 'react';
import { usuariosService } from '../../../services/usuarios.service';
import { parametroService } from '../../../services/parametro.service';
import { rolService } from '../../../services/rol.service';
import { usuarioRolService } from '../../../services/usuario-rol.service';
import { UsuariosFilters } from './UsuariosFilters';
import { UsuariosTable } from './UsuariosTable';
import { UsuarioFormModal } from './UsuarioFormModal';
import { UsuarioFotoModal } from './UsuarioFotoModal';
import { UsuarioRolModal } from './UsuarioRolModal';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { Toast } from './ui/Toast';
//import { tienePermiso } from '../../../utils/permisos';
import { usePermisos } from '../../../hooks/usePermisos';

export function UsuariosPage() {
  // Estados de lista y filtros
  const { tienePermiso } = usePermisos();

  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({ estado: '', nombres: '', email: '' });
  const [estadosUsuario, setEstadosUsuario] = useState({});

  // Acciones genéricas
  const [modalAccion, setModalAccion] = useState(null);
  const [formData, setFormData] = useState(null);
  const [toast, setToast] = useState(null);

  // Estados para foto en formulario
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreviewUrl, setFotoPreviewUrl] = useState(null);

  // Modal de foto independiente
  const [modalFoto, setModalFoto] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);

  // Estados para roles
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [modalSeleccionRol, setModalSeleccionRol] = useState(null);
  const [rolSeleccionado, setRolSeleccionado] = useState('');
  const [modalRol, setModalRol] = useState(null);

  // Paginación y ordenamiento
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);
  const [orden, setOrden] = useState({ campo: 'nombres', direccion: 'asc' });

  // Historial de roles
  const [rolesExpandidos, setRolesExpandidos] = useState({});

  // Cargas iniciales
  useEffect(() => {
    const cargarEstados = async () => {
      try {
        const { data } = await parametroService.obtenerPorGrupo('ESTADO_USUARIO');
        setEstadosUsuario(data.datos || {});
      } catch (error) {
        console.error('Error cargando estados de usuario', error);
      }
    };
    cargarEstados();
  }, []);

  useEffect(() => {
    const cargarRoles = async () => {
      try {
        const { data } = await rolService.listar();
        const activos = (data.datos || []).filter(r => r.estado_rol === 'ACT');
        setRolesDisponibles(activos);
      } catch (error) {
        console.error('Error cargando roles', error);
      }
    };
    cargarRoles();
  }, []);

  const cargarUsuarios = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await usuariosService.listar({
        estado: filtros.estado || undefined,
        nombres: filtros.nombres || undefined,
        email: filtros.email || undefined,
      });
      setUsuarios(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al cargar usuarios', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  // Manejadores
  const handleFiltroChange = (e) => {
    setFiltros(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleOrdenChange = (campo) => {
    setOrden(prev => ({
      campo,
      direccion: prev.campo === campo && prev.direccion === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleAction = (tipo, usuario, payload) => {
    setModalAccion({ tipo, usuario, payload });
  };

  const ejecutarAccion = async () => {
    const { tipo, usuario, payload } = modalAccion;
    try {
      if (tipo === 'activar') await usuariosService.activar(usuario.id);
      else if (tipo === 'inactivar') await usuariosService.inactivar(usuario.id);
      else if (tipo === 'bloquear') await usuariosService.bloquear(usuario.id, payload?.duracion);
      else if (tipo === 'eliminar') await usuariosService.eliminar(usuario.id);
      else if (tipo === 'resetPassword') {
        const response = await usuariosService.resetPassword(usuario.id);
        const pass = response.data.datos?.passwordGenerada;
        const emailUsuario = response.data.datos?.email || usuario.email;
        setToast({ mensaje: pass ? `🔑 Nueva contraseña para ${emailUsuario}: ${pass}` : 'Contraseña reseteada exitosamente.', tipo: 'success' });
        setModalAccion(null);
        return;
      }
      setToast({ mensaje: `Acción '${tipo}' realizada con éxito.`, tipo: 'success' });
      cargarUsuarios();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  const handleEditar = async (usuario) => {
    setFormData({
      nombres: usuario.nombres,
      primer_apellido: usuario.primer_apellido,
      segundo_apellido: usuario.segundo_apellido || '',
      email: usuario.email,
      documento_identidad: usuario.documento_identidad,
    });
    setFotoFile(null);
    try {
      const { data } = await usuariosService.obtenerFotoDeUsuario(usuario.id);
      setFotoPreviewUrl(data?.datos?.foto || null);
    } catch { setFotoPreviewUrl(null); }
    setModalAccion({ tipo: 'editar', usuario });
  };

  const handleCrear = () => {
    setFormData({ nombres: '', primer_apellido: '', segundo_apellido: '',documento_identidad: '', email: '', password: '' });
    setFotoFile(null);
    setFotoPreviewUrl(null);
    setModalAccion({ tipo: 'crear' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFotoPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    } else {
      setFotoFile(null);
      setFotoPreviewUrl(null);
    }
  };

  const handleQuitarFoto = () => {
    setFotoFile(null);
    setFotoPreviewUrl(null);
  };

  const handleFormFieldChange = (campo, valor) => {
    setFormData(prev => ({ ...prev, [campo]: valor }));
  };

  
  const handleSubmitForm = async (e) => {
  if (e && e.preventDefault)e.preventDefault();
  try {
    if (modalAccion.tipo === 'crear') {
      await usuariosService.crear(formData);
      setToast({ mensaje: 'Usuario creado exitosamente.', tipo: 'success' });
    } else {
      await usuariosService.actualizar(modalAccion.usuario.id, formData);
      setToast({ mensaje: 'Usuario actualizado exitosamente.', tipo: 'success' });
    }
    cargarUsuarios();
    setModalAccion(null);
  } catch (error) {
    // Mejor captura de errores de validación
    if (error.response?.data?.errores) {
      const mensajes = error.response.data.errores.map(err => `${err.path}: ${err.msg}`).join('\n');
      setToast({ mensaje: mensajes, tipo: 'error' });
    } else if (error.response?.data?.mensaje) {
      setToast({ mensaje: error.response.data.mensaje, tipo: 'error' });
    } else {
      setToast({ mensaje: 'Error al guardar usuario.', tipo: 'error' });
    }
  }
};

  // Foto independiente
  const handleVerFoto = async (usuario) => {
    setModalFoto({ usuario });
    try {
      const { data } = await usuariosService.obtenerFotoDeUsuario(usuario.id);
      setFotoPreview(data?.datos?.foto || null);
    } catch { setFotoPreview(null); }
  };

  const handleSubirFoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('foto', file);
    try {
      await usuariosService.subirFoto(modalFoto.usuario.id, formData);
      setToast({ mensaje: 'Foto actualizada', tipo: 'success' });
      const { data } = await usuariosService.obtenerFotoDeUsuario(modalFoto.usuario.id);
      setFotoPreview(data?.datos?.foto || null);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al subir foto', tipo: 'error' });
    }
  };

  const handleEliminarFoto = async () => {
    try {
      await usuariosService.eliminarFoto(modalFoto.usuario.id);
      setFotoPreview(null);
      setToast({ mensaje: 'Foto eliminada', tipo: 'success' });
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al eliminar foto', tipo: 'error' });
    }
  };

  // Roles
  const handleActivarRol = (usuario) => {
    setRolSeleccionado('');
    setModalSeleccionRol({ usuario });
  };

  const handleConfirmActivarRol = async () => {
    if (!rolSeleccionado) {
      setToast({ mensaje: 'Debe seleccionar un rol', tipo: 'error' });
      return;
    }
    try {
      await usuarioRolService.asignarRol(modalSeleccionRol.usuario.id, parseInt(rolSeleccionado));
      setToast({ mensaje: 'Rol activado exitosamente.', tipo: 'success' });
      cargarUsuarios();
      setModalSeleccionRol(null);
      setRolSeleccionado('');
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al activar rol', tipo: 'error' });
    }
  };

  const handleDesactivarRol = (usuario) => {
    setModalRol({ tipo: 'desactivar', usuario });
  };

  const ejecutarAccionRol = async () => {
    const { usuario } = modalRol;
    try {
      await usuarioRolService.desactivarAsignacion(usuario.id, usuario.rol_id);
      setToast({ mensaje: 'Rol desactivado exitosamente.', tipo: 'success' });
      cargarUsuarios();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al desactivar rol', tipo: 'error' });
    } finally {
      setModalRol(null);
    }
  };

  const toggleHistorial = async (usuarioId) => {
    if (rolesExpandidos[usuarioId]) {
      setRolesExpandidos(prev => {
        const nuevo = { ...prev };
        delete nuevo[usuarioId];
        return nuevo;
      });
      return;
    }
    setRolesExpandidos(prev => ({ ...prev, [usuarioId]: { cargando: true, historial: [] } }));
    try {
      const { data } = await usuarioRolService.listarRolesDeUsuario(usuarioId, false);
      setRolesExpandidos(prev => ({ ...prev, [usuarioId]: { cargando: false, historial: data.datos || [] } }));
    } catch (error) {
      setToast({ mensaje: 'Error al cargar historial de roles', tipo: 'error' });
      setRolesExpandidos(prev => {
        const nuevo = { ...prev };
        delete nuevo[usuarioId];
        return nuevo;
      });
    }
  };

  // Ordenamiento y paginación
  const usuariosOrdenados = [...usuarios].sort((a, b) => {
    let aVal = a[orden.campo] ?? '';
    let bVal = b[orden.campo] ?? '';
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();
    if (aVal < bVal) return orden.direccion === 'asc' ? -1 : 1;
    if (aVal > bVal) return orden.direccion === 'asc' ? 1 : -1;
    return 0;
  });

  const totalUsuarios = usuariosOrdenados.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalUsuarios / registrosPorPagina);
  const usuariosPaginados = registrosPorPagina === 'todos'
    ? usuariosOrdenados
    : usuariosOrdenados.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  const handlePaginaChange = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPaginaActual(nuevaPagina);
  };

  const handleRegistrosPorPaginaChange = (e) => {
    const valor = e.target.value;
    setRegistrosPorPagina(valor === 'todos' ? 'todos' : parseInt(valor));
    setPaginaActual(1);
  };

  const renderOrdenIcon = (campo) => {
    const esActivo = orden.campo === campo;
    return (
      <span className="inline-flex flex-col ml-1 leading-none">
        <span className={esActivo && orden.direccion === 'asc' ? 'text-emerald-600' : 'text-gray-300'}>▲</span>
        <span className={esActivo && orden.direccion === 'desc' ? 'text-emerald-600' : 'text-gray-300'}>▼</span>
      </span>
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h2>
        {tienePermiso('usuarios:crear') && (
          <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
            <span>+</span><span>Nuevo Usuario</span>
          </button>
        )}
      </div>

      <UsuariosFilters filtros={filtros} estadosUsuario={estadosUsuario} onFilterChange={handleFiltroChange} />

      <UsuariosTable
        usuariosPaginados={usuariosPaginados}
        loading={loading}
        estadosUsuario={estadosUsuario}
        orden={orden}
        paginaActual={paginaActual}
        registrosPorPagina={registrosPorPagina}
        totalUsuarios={totalUsuarios}
        rolesExpandidos={rolesExpandidos}
        onOrdenChange={handleOrdenChange}
        onToggleHistorial={toggleHistorial}
        onAction={handleAction}
        onEditar={handleEditar}
        onActivarRol={handleActivarRol}
        onDesactivarRol={handleDesactivarRol}
        onVerFoto={handleVerFoto}
        renderOrdenIcon={renderOrdenIcon}
      />

      {/* Paginación */}
      <div className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row justify-between items-center">
        <div className="flex items-center space-x-2 mb-2 sm:mb-0">
          <span className="text-sm text-gray-600">Mostrar</span>
          <select value={registrosPorPagina} onChange={handleRegistrosPorPaginaChange} className="border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm">
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value="todos">Todos</option>
          </select>
          <span className="text-sm text-gray-600">registros</span>
        </div>
        <div className="flex items-center space-x-1">
          <button onClick={() => handlePaginaChange(paginaActual - 1)} disabled={paginaActual === 1} className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50">Anterior</button>
          {registrosPorPagina !== 'todos' && Array.from({ length: totalPaginas }, (_, i) => i + 1).map(pagina => (
            <button key={pagina} onClick={() => handlePaginaChange(pagina)} className={`px-3 py-1 border rounded-md text-sm ${pagina === paginaActual ? 'bg-emerald-600 text-white' : 'border-gray-300 hover:bg-gray-100'}`}>
              {pagina}
            </button>
          ))}
          <button onClick={() => handlePaginaChange(paginaActual + 1)} disabled={paginaActual === totalPaginas || registrosPorPagina === 'todos'} className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50">Siguiente</button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={modalAccion && ['activar','inactivar','bloquear','eliminar','resetPassword'].includes(modalAccion.tipo)}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={`Confirmar ${modalAccion?.tipo}`}
        message={`¿Está seguro de realizar la acción ${modalAccion?.tipo}?`}
      />

      <UsuarioFormModal
        modalAccion={modalAccion}
        formData={formData}
        fotoPreviewUrl={fotoPreviewUrl}
        onClose={() => setModalAccion(null)}
        onSubmit={handleSubmitForm}
        onFileChange={handleFileChange}
        onQuitarFoto={handleQuitarFoto}
        onFieldChange={handleFormFieldChange}
      />

      <UsuarioFotoModal
        modalFoto={modalFoto}
        fotoPreview={fotoPreview}
        onClose={() => { setModalFoto(null); setFotoPreview(null); }}
        onSubirFoto={handleSubirFoto}
        onEliminarFoto={handleEliminarFoto}
      />

      <UsuarioRolModal
        isOpen={!!modalSeleccionRol}
        usuario={modalSeleccionRol?.usuario}
        rolesDisponibles={rolesDisponibles}
        rolSeleccionado={rolSeleccionado}
        onRolChange={setRolSeleccionado}
        onCancel={() => setModalSeleccionRol(null)}
        onActivar={handleConfirmActivarRol}
      />

      <ConfirmDialog
        isOpen={!!modalRol}
        onClose={() => setModalRol(null)}
        onConfirm={ejecutarAccionRol}
        title="Desactivar rol"
        message="¿Está seguro de desactivar el rol de este usuario?"
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}