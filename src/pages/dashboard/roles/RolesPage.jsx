import { useState, useEffect, useCallback } from 'react';
import { rolService } from '../../../services/rol.service';
import { parametroService } from '../../../services/parametro.service';
import { RolesFilters } from './RolesFilters';
import { RolesTable } from './RolesTable';
import { RoleFormModal } from './RoleFormModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { AsignarPermisosModal } from './AsignarPermisosModal'; // <-- NUEVO


export function RolesPage() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [estadosRol, setEstadosRol] = useState({});
  const [modalForm, setModalForm] = useState(null); // { tipo: 'crear'|'editar', rol }
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });
  const [modalAccion, setModalAccion] = useState(null); // { tipo: 'activar'|'inactivar', rol }
  const [toast, setToast] = useState(null);

    const [rolSeleccionado, setRolSeleccionado] = useState(null);
  const [showPermisosModal, setShowPermisosModal] = useState(false);

  const cargarRoles = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await rolService.listar();
      setRoles(data.datos || []);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar roles', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarRoles(); }, [cargarRoles]);

  useEffect(() => {
    const cargarEstados = async () => {
      try {
        const { data } = await parametroService.obtenerPorGrupo('ESTADO_ROL');
        setEstadosRol(data.datos || {});
      } catch (error) {
        console.error('Error cargando estados de rol', error);
      }
    };
    cargarEstados();
  }, []);

  const rolesFiltrados = roles.filter(rol =>
    rol.nombre.toLowerCase().includes(filtro.toLowerCase())
  );

  const handleCrear = () => {
    setFormData({ nombre: '', descripcion: '' });
    setModalForm({ tipo: 'crear' });
  };
  const handleGestionarPermisos = (rol) => {
  setRolSeleccionado(rol);
  setShowPermisosModal(true);
};

  const handleEditar = (rol) => {
    setFormData({ nombre: rol.nombre, descripcion: rol.descripcion || '' });
    setModalForm({ tipo: 'editar', rol });
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      if (modalForm.tipo === 'crear') {
        await rolService.crear(formData);
        setToast({ mensaje: 'Rol creado exitosamente.', tipo: 'success' });
      } else {
        await rolService.actualizar(modalForm.rol.id, formData);
        setToast({ mensaje: 'Rol actualizado.', tipo: 'success' });
      }
      cargarRoles();
      setModalForm(null);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al guardar rol', tipo: 'error' });
    }
  };

  const ejecutarAccion = async () => {
    const { tipo, rol } = modalAccion;
    try {
      if (tipo === 'activar') {
        await rolService.activar(rol.id);
        setToast({ mensaje: 'Rol activado.', tipo: 'success' });
      } else if (tipo === 'inactivar') {
        await rolService.inactivar(rol.id);
        setToast({ mensaje: 'Rol inactivado.', tipo: 'success' });
      }
      cargarRoles();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Roles</h2>
        <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
          <span>+</span><span>Nuevo Rol</span>
        </button>
      </div>

      <RolesFilters filtro={filtro} onFilterChange={setFiltro} />

      <RolesTable
        roles={rolesFiltrados}
        loading={loading}
        estadosRol={estadosRol}
        onEditar={handleEditar}
        onAccion={(tipo, rol) => setModalAccion({ tipo, rol })}
        onGestionarPermisos={handleGestionarPermisos}
      />

      <RoleFormModal
        modalForm={modalForm}
        formData={formData}
        onClose={() => setModalForm(null)}
        onSubmit={handleSubmitForm}
        onFieldChange={(campo, valor) => setFormData(prev => ({ ...prev, [campo]: valor }))}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={modalAccion?.tipo === 'activar' ? 'Confirmar activación' : 'Confirmar inactivación'}
        message={modalAccion?.tipo === 'activar' ? '¿Está seguro de activar este rol?' : '¿Está seguro de inactivar este rol?'}
      />

       <AsignarPermisosModal
  isOpen={showPermisosModal}
  onClose={() => {
    setShowPermisosModal(false);
    setRolSeleccionado(null);
  }}
  rolId={rolSeleccionado?.id}
  rolNombre={rolSeleccionado?.nombre}
  onToast={setToast} // <-- PASAR setToast
/>

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}