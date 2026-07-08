import { useState, useEffect, useCallback } from 'react';
import { usuariosService } from '../../../services/usuarios.service';
import { rolService } from '../../../services/rol.service';
import { usuarioRolService } from '../../../services/usuario-rol.service';
import { UsuariosRolesTable } from './UsuariosRolesTable';
import { AsignarRolModal } from './AsignarRolModal';
import { Modal } from '../../../components/ui/Modal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';

export function UsuariosRolesPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [rolesAsignados, setRolesAsignados] = useState([]);
  const [rolesDisponibles, setRolesDisponibles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalUsuario, setModalUsuario] = useState(false);
  const [modalAsignarRol, setModalAsignarRol] = useState(false);
  const [rolSeleccionado, setRolSeleccionado] = useState('');
  const [modalAccion, setModalAccion] = useState(null); // { tipo, asignacion }
  const [toast, setToast] = useState(null);
  const [filtroUsuarios, setFiltroUsuarios] = useState('');

  // Cargar usuarios para selector
  const cargarUsuarios = useCallback(async () => {
    try {
      const { data } = await usuariosService.listar({ nombres: filtroUsuarios });
      setUsuarios(data.datos || []);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar usuarios', tipo: 'error' });
    }
  }, [filtroUsuarios]);

  useEffect(() => { cargarUsuarios(); }, [cargarUsuarios]);

  // Cargar roles activos
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await rolService.listar();
        setRolesDisponibles((data.datos || []).filter(r => r.estado_rol === 'ACT'));
      } catch (error) {
        setToast({ mensaje: 'Error al cargar roles', tipo: 'error' });
      }
    };
    cargar();
  }, []);

  // Cargar roles del usuario seleccionado
  const cargarRolesAsignados = useCallback(async (usuarioId) => {
    setLoading(true);
    try {
      const { data } = await usuarioRolService.listarRolesDeUsuario(usuarioId, false);
      setRolesAsignados(data.datos || []);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar asignaciones', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  const seleccionarUsuario = (usuario) => {
    setUsuarioSeleccionado(usuario);
    setModalUsuario(false);
    cargarRolesAsignados(usuario.id);
  };

  const handleAsignarRol = async () => {
    if (!rolSeleccionado) { setToast({ mensaje: 'Debe seleccionar un rol', tipo: 'error' }); return; }
    try {
      await usuarioRolService.asignarRol(usuarioSeleccionado.id, parseInt(rolSeleccionado));
      setToast({ mensaje: 'Rol asignado exitosamente.', tipo: 'success' });
      setModalAsignarRol(false);
      setRolSeleccionado('');
      cargarRolesAsignados(usuarioSeleccionado.id);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al asignar rol', tipo: 'error' });
    }
  };

  const ejecutarAccion = async () => {
    const { tipo, asignacion } = modalAccion;
    try {
      if (tipo === 'desactivar') {
        await usuarioRolService.desactivarAsignacion(asignacion.usuario_id, asignacion.rol_id);
        setToast({ mensaje: 'Asignación desactivada.', tipo: 'success' });
      } else if (tipo === 'reactivar') {
        await usuarioRolService.asignarRol(asignacion.usuario_id, asignacion.rol_id);
        setToast({ mensaje: 'Asignación reactivada.', tipo: 'success' });
      }
      cargarRolesAsignados(usuarioSeleccionado.id);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Asignación de Roles a Usuarios</h2>
        <button onClick={() => setModalUsuario(true)} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
          <span>👤</span><span>Seleccionar Usuario</span>
        </button>
      </div>

      {usuarioSeleccionado && (
        <div className="bg-white rounded-lg shadow p-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">{usuarioSeleccionado.nombres} {usuarioSeleccionado.primer_apellido}</h3>
            <p className="text-sm text-gray-600">{usuarioSeleccionado.email}</p>
          </div>
          <button onClick={() => setModalAsignarRol(true)} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Asignar Rol
          </button>
        </div>
      )}

      {usuarioSeleccionado && (
        <UsuariosRolesTable
          rolesAsignados={rolesAsignados}
          loading={loading}
          onAccion={(tipo, asig) => setModalAccion({ tipo, asignacion: asig })}
        />
      )}

      {/* Modal seleccionar usuario */}
      <Modal isOpen={modalUsuario} onClose={() => setModalUsuario(false)} title="Seleccionar Usuario">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Buscar usuario..."
            value={filtroUsuarios}
            onChange={(e) => setFiltroUsuarios(e.target.value)}
            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3"
          />
        </div>
        <div className="max-h-60 overflow-y-auto">
          {usuarios.map(u => (
            <div key={u.id} className="p-2 hover:bg-gray-100 cursor-pointer rounded" onClick={() => seleccionarUsuario(u)}>
              <p className="font-medium">{u.nombres} {u.primer_apellido}</p>
              <p className="text-sm text-gray-600">{u.email}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* Modal asignar rol */}
      <AsignarRolModal
        isOpen={modalAsignarRol}
        onClose={() => setModalAsignarRol(false)}
        rolesDisponibles={rolesDisponibles}
        rolSeleccionado={rolSeleccionado}
        onRolChange={setRolSeleccionado}
        onAsignar={handleAsignarRol}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={modalAccion?.tipo === 'desactivar' ? 'Confirmar desactivación' : 'Confirmar reactivación'}
        message={modalAccion?.tipo === 'desactivar' ? '¿Está seguro de desactivar esta asignación?' : '¿Está seguro de reactivar esta asignación?'}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}