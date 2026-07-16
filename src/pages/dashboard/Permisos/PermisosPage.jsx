import { useState, useEffect, useCallback } from 'react';
import { permisoService } from '../../../services/permiso.service';
import { usePermisos } from '../../../hooks/usePermisos';
import { PermisosFilters } from './PermisosFilters';
import { PermisosTable } from './PermisosTable';
import { PermisoFormModal } from './PermisoFormModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { Paginador } from '../../../components/ui/Paginador';

export function PermisosPage() {
  const { tienePermiso } = usePermisos();
  const [permisos, setPermisos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [modalForm, setModalForm] = useState(null);
  const [formData, setFormData] = useState({ codigo: '', nombre: '', descripcion: '' });
  const [modalAccion, setModalAccion] = useState(null);
  const [toast, setToast] = useState(null);

  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);

  const cargarPermisos = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await permisoService.listar();
      setPermisos(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar permisos', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { cargarPermisos(); }, [cargarPermisos]);

  // Filtrado local
  const permisosFiltrados = permisos.filter(p =>
    p.nombre?.toLowerCase().includes(filtro.toLowerCase()) ||
    p.codigo?.toLowerCase().includes(filtro.toLowerCase())
  );

  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(permisosFiltrados.length / registrosPorPagina);
  const permisosPaginados = registrosPorPagina === 'todos'
    ? permisosFiltrados
    : permisosFiltrados.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  const handleCrear = () => {
    setFormData({ codigo: '', nombre: '', descripcion: '' });
    setModalForm({ tipo: 'crear' });
  };

  const handleEditar = (permiso) => {
    setFormData({
      codigo: permiso.codigo,
      nombre: permiso.nombre,
      descripcion: permiso.descripcion || '',
    });
    setModalForm({ tipo: 'editar', permiso });
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      if (modalForm.tipo === 'crear') {
        await permisoService.crear(formData);
        setToast({ mensaje: 'Permiso creado exitosamente.', tipo: 'success' });
      } else {
        await permisoService.actualizar(modalForm.permiso.id, formData);
        setToast({ mensaje: 'Permiso actualizado.', tipo: 'success' });
      }
      cargarPermisos();
      setModalForm(null);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al guardar', tipo: 'error' });
    }
  };

  const ejecutarAccion = async () => {
    const { tipo, permiso } = modalAccion;
    try {
      if (tipo === 'eliminar') {
        await permisoService.eliminar(permiso.id);
        setToast({ mensaje: 'Permiso eliminado', tipo: 'success' });
      }
      cargarPermisos();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  const handleActivar = async (id) => {
  if (!window.confirm('¿Activar este permiso?')) return;
  try {
    await permisoService.activar(id);
    setToast({ mensaje: 'Permiso activado', tipo: 'success' });
    cargarPermisos();
  } catch (error) {
    setToast({ mensaje: error?.response?.data?.mensaje || 'Error', tipo: 'error' });
  }
};

const handleInactivar = async (id) => {
  if (!window.confirm('¿Inactivar este permiso?')) return;
  try {
    await permisoService.inactivar(id);
    setToast({ mensaje: 'Permiso inactivado', tipo: 'success' });
    cargarPermisos();
  } catch (error) {
    setToast({ mensaje: error?.response?.data?.mensaje || 'Error', tipo: 'error' });
  }
};

  if (!tienePermiso('permisos.listar')) {
    return <div className="p-6 text-center text-gray-600">No tienes permiso para ver esta página.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Permisos</h2>
        {tienePermiso('permisos.crear') && (
          <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
            + Nuevo Permiso
          </button>
        )}
      </div>

      <PermisosFilters filtro={filtro} onFilterChange={setFiltro} />

      <PermisosTable
        permisos={permisosPaginados}
        loading={loading}
        onEditar={handleEditar}
        onAccion={(tipo, permiso) => setModalAccion({ tipo, permiso })}
        tienePermiso={tienePermiso}
      />

      <Paginador
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        registrosPorPagina={registrosPorPagina}
        onPaginaChange={setPaginaActual}
        onRegistrosPorPaginaChange={(e) => {
          const val = e.target.value;
          setRegistrosPorPagina(val === 'todos' ? 'todos' : parseInt(val));
          setPaginaActual(1);
        }}
      />

      <PermisoFormModal
        modalForm={modalForm}
        formData={formData}
        setFormData={setFormData}
        onClose={() => setModalForm(null)}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title="Confirmar eliminación"
        message={`¿Está seguro de eliminar el permiso "${modalAccion?.permiso?.nombre}"?`}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}