import { useState, useEffect, useCallback } from 'react';
import { autoridadService } from '../../../services/autoridad.service';
import { cargoService } from '../../../services/cargo.service';
import { personaService } from '../../../services/persona.service';
import { parametroService } from '../../../services/parametro.service';
import { useCadenaGeografica } from '../../../hooks/useCadenaGeografica';
import { AutoriadesFilters } from './AutoridadesFilters';
import { AutoridadesTable } from './AutoridadesTable';
import { AutoridadFormModal } from './AutoridadFormModal';
import { InactivarAutoridadModal } from './InactivarAutoridadModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { Paginador } from '../../../components/ui/Paginador';
import { GenerarCertificadoModal } from './GenerarCertificadoModal';


export function AutoridadesPage() {
  const [autoridades, setAutoridades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({ estado: '', cargo_id: '', cod_dep: '', nombres: '' });
  const [estadosAutoridad, setEstadosAutoridad] = useState({});
  const [cargos, setCargos] = useState([]);
  const [personas, setPersonas] = useState([]);

  const [modalForm, setModalForm] = useState(null);
  const [formData, setFormData] = useState({
    cargo_id: '', persona_id: '', cod_dep: '', cod_reg: '', cod_com: '',
    fecha_inicio: '', fecha_fin: '', glosa: '', estado: '',
  });
  const [busquedaPersona, setBusquedaPersona] = useState('');

  const [modalAccion, setModalAccion] = useState(null);
  const [modalInactivar, setModalInactivar] = useState(null);
  const [toast, setToast] = useState(null);

  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);
const handleGenerarCertificado = (autoridad) => {
  setModalCert(autoridad);
}; 
  const [modalCert, setModalCert] = useState(null);
  // Hook de cadena geográfica activado al abrir el modal
  const { departamentos, provincias, regionales, comunidades } = useCadenaGeografica(
    !!modalForm,
    formData.cod_dep,
    formData.cod_prov,
    formData.cod_reg
  );

  // Cargas iniciales (estados, cargos)
  const cargarDatosIniciales = useCallback(async () => {
    try {
      const [estRes, cargosRes] = await Promise.all([
        parametroService.obtenerPorGrupo('ESTADO_AUTORIDAD'),
        cargoService.listar(),
      ]);
      setEstadosAutoridad(estRes.data.datos || {});
      setCargos(cargosRes.data.datos || []);
    } catch (error) {
      console.error('Error cargando datos iniciales', error);
    }
  }, []);

  useEffect(() => { cargarDatosIniciales(); }, [cargarDatosIniciales]);

  const cargarAutoridades = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.cargo_id) params.cargo_id = filtros.cargo_id;
      if (filtros.cod_dep) params.cod_dep = filtros.cod_dep;
      if (filtros.nombres) params.nombres = filtros.nombres;
      const { data } = await autoridadService.listar(params);
      setAutoridades(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar autoridades', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => { cargarAutoridades(); }, [cargarAutoridades]);

  const handleFiltroChange = (e) => {
    setFiltros(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCrear = () => {
    setFormData({
      cargo_id: '', persona_id: '', cod_dep: '', cod_reg: '', cod_com: '',
      fecha_inicio: '', fecha_fin: '', glosa: '', estado: '',
    });
    setBusquedaPersona('');
    setModalForm({ tipo: 'crear' });
  };

  const handleEditar = (autoridad) => {
    setFormData({
      cargo_id: autoridad.cargo_id,
      persona_id: autoridad.persona_id,
      cod_dep: autoridad.cod_dep || '',
      cod_reg: autoridad.cod_reg || '',
      cod_com: autoridad.cod_com || '',
      fecha_inicio: autoridad.fecha_inicio?.slice(0, 10) || '',
      fecha_fin: autoridad.fecha_fin?.slice(0, 10) || '',
      glosa: autoridad.glosa || '',
      estado: autoridad.estado,
    });
    setBusquedaPersona(`${autoridad.nombres} ${autoridad.primer_apellido} - ${autoridad.documento_identidad}`);
    setModalForm({ tipo: 'editar', autoridad });
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    const datos = { ...formData };
    if (!datos.fecha_fin) delete datos.fecha_fin;
    if (!datos.glosa) delete datos.glosa;
    if (!datos.estado) delete datos.estado;

    try {
      if (modalForm.tipo === 'crear') {
        await autoridadService.crear(datos);
        setToast({ mensaje: 'Autoridad creada', tipo: 'success' });
      } else {
        await autoridadService.actualizar(modalForm.autoridad.id, datos);
        setToast({ mensaje: 'Autoridad actualizada', tipo: 'success' });
      }
      cargarAutoridades();
      setModalForm(null);
    } catch (error) {
      let mensaje = error.response?.data?.mensaje || 'Error al guardar';
      setToast({ mensaje, tipo: 'error' });
    }
  };

  const handleAccion = (tipo, autoridad) => {
    if (autoridad.estado === 'ELI' && (tipo === 'activar' || tipo === 'suspender' || tipo === 'eliminar')) {
      setToast({ mensaje: 'No se puede modificar una autoridad eliminada.', tipo: 'error' });
      return;
    }
    if (tipo === 'inactivar') {
      setModalInactivar({ autoridad });
    } else {
      setModalAccion({ tipo, autoridad });
    }
  };

  const ejecutarAccion = async () => {
    const { tipo, autoridad } = modalAccion;
    if (autoridad.estado === 'ELI') {
      setToast({ mensaje: 'No se puede modificar una autoridad eliminada.', tipo: 'error' });
      setModalAccion(null);
      return;
    }
    try {
      if (tipo === 'activar') await autoridadService.activar(autoridad.id);
      else if (tipo === 'suspender') await autoridadService.suspender(autoridad.id);
      else if (tipo === 'eliminar') await autoridadService.eliminar(autoridad.id);
      setToast({ mensaje: `Autoridad ${tipo === 'activar' ? 'activada' : tipo + 'a'} exitosamente`, tipo: 'success' });
      cargarAutoridades();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  const handleInactivar = async (fechaFin) => {
    const autoridad = modalInactivar?.autoridad;
    if (!autoridad) return;
    if (autoridad.estado === 'ELI') {
      setToast({ mensaje: 'No se puede modificar una autoridad eliminada.', tipo: 'error' });
      setModalInactivar(null);
      return;
    }
    try {
      await autoridadService.inactivar(autoridad.id, fechaFin || null);
      setToast({ mensaje: 'Autoridad inactivada exitosamente', tipo: 'success' });
      cargarAutoridades();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al inactivar', tipo: 'error' });
    } finally {
      setModalInactivar(null);
    }
  };

  // Paginación
  const totalAutoridades = autoridades.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalAutoridades / registrosPorPagina);
  const autoridadesPaginadas = registrosPorPagina === 'todos'
    ? autoridades
    : autoridades.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  const handlePaginaChange = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPaginaActual(nuevaPagina);
  };

  const handleRegistrosPorPaginaChange = (e) => {
    const valor = e.target.value;
    setRegistrosPorPagina(valor === 'todos' ? 'todos' : parseInt(valor));
    setPaginaActual(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Autoridades</h2>
        <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          + Nueva Autoridad
        </button>
      </div>

      <AutoriadesFilters
        filtros={filtros}
        estadosAutoridad={estadosAutoridad}
        cargos={cargos}
        onChange={handleFiltroChange}
      />

      <AutoridadesTable
        autoridades={autoridadesPaginadas}
        loading={loading}
        estadosAutoridad={estadosAutoridad}
        onGenerarCertificado={handleGenerarCertificado} 
        onEditar={handleEditar}
        onAccion={handleAccion}
      />

      <Paginador
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        registrosPorPagina={registrosPorPagina}
        onPaginaChange={handlePaginaChange}
        onRegistrosPorPaginaChange={handleRegistrosPorPaginaChange}
      />

      <AutoridadFormModal
        isOpen={!!modalForm}
        onClose={() => setModalForm(null)}
        formData={formData}
        setFormData={setFormData}
        cargos={cargos}
        personas={personas}
        onSubmit={handleSubmitForm}
        busquedaPersona={busquedaPersona}
        setBusquedaPersona={setBusquedaPersona}
        modoEdicion={modalForm?.tipo === 'editar'}
        departamentos={departamentos}
        provinciasForm={provincias}
        regionalesForm={regionales}
        comunidadesForm={comunidades}
      />

      <InactivarAutoridadModal
        isOpen={!!modalInactivar}
        onClose={() => setModalInactivar(null)}
        onConfirm={handleInactivar}
        autoridad={modalInactivar?.autoridad}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={`Confirmar ${modalAccion?.tipo || ''}`}
        message={`¿Está seguro de ${modalAccion?.tipo || ''} esta autoridad?`}
        disabled={modalAccion?.autoridad?.estado === 'ELI'}
      />

<GenerarCertificadoModal
  isOpen={!!modalCert}
  onClose={() => setModalCert(null)}
  autoridad={modalCert}
/>

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}