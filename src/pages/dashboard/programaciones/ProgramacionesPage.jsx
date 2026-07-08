import { useState, useEffect, useCallback } from 'react';
import { programacionService } from '../../../services/programacion.service';
import { regionalService } from '../../../services/regional.service';
import { provinciaService } from '../../../services/provincia.service';
import { parametroService } from '../../../services/parametro.service';
import { useCadenaGeografica } from '../../../hooks/useCadenaGeografica';
import { ProgramacionesFilters } from './ProgramacionesFilters';
import { ProgramacionesTable } from './ProgramacionesTable';
import { ProgramacionFormModal } from './ProgramacionFormModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { Paginador } from '../../../components/ui/Paginador';

export function ProgramacionesPage() {
  // Estados de la cadena geográfica (se gestionan con el hook)
  const [modalForm, setModalForm] = useState(null);
  const [formData, setFormData] = useState({
    cod_dep: '', cod_prov: '', cod_reg: '', fecha_inicio: '', fecha_fin: '', glosa: '',
  });

  // El hook se activa solo cuando el modal está abierto
  const { departamentos, provincias, regionales } = useCadenaGeografica(
    !!modalForm,
    formData.cod_dep,
    formData.cod_prov
  );

  // Regionales para el filtro (pueden seguir manejándose aparte o también refactorizarse más adelante)
  const [regionalesFiltro, setRegionalesFiltro] = useState([]);
  const [estados, setEstados] = useState({});

  // Datos principales
  const [programaciones, setProgramaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({ cod_reg: '', estado: '' });

  const [modalAccion, setModalAccion] = useState(null);
  const [toast, setToast] = useState(null);

  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);

  // ======================== CARGAS INICIALES ========================
  useEffect(() => {
    const cargar = async () => {
      try {
        const [estRes] = await Promise.all([
          parametroService.obtenerPorGrupo('ESTADO_PROGRAMACION'),
        ]);
        setEstados(estRes.data.datos || {});
      } catch (error) {
        console.error('Error cargando estados', error);
      }
    };
    cargar();
  }, []);

  // Cargar programaciones
  const cargarProgramaciones = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtros.cod_reg) params.cod_reg = filtros.cod_reg;
      if (filtros.estado) params.estado = filtros.estado;
      const { data } = await programacionService.listar(params);
      setProgramaciones(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar programaciones', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => { cargarProgramaciones(); }, [cargarProgramaciones]);

  // ======================== MANEJADORES ========================
  const handleFiltroChange = (e) => {
    setFiltros(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCrear = () => {
    setFormData({
      cod_dep: '', cod_prov: '', cod_reg: '', fecha_inicio: '', fecha_fin: '', glosa: '',
    });
    setModalForm({ tipo: 'crear' });
  };

  const handleEditar = async (prog) => {
    try {
      const { data: regData } = await regionalService.obtenerPorCodigo(prog.cod_reg);
      const regional = regData.datos;
      if (regional) {
        const { data: provData } = await provinciaService.obtenerPorCodigo(regional.cod_prov);
        const provincia = provData.datos;
        if (provincia) {
          // Cargar regionales de la provincia correspondiente (para que el selector funcione)
          const { data: regsData } = await regionalService.listar({ cod_prov: regional.cod_prov });
          // Nota: el hook ya cargará las provincias y regionales automáticamente al establecer cod_dep y cod_prov, 
          // pero necesitamos precargar las listas para la edición.
          setFormData({
            cod_dep: provincia.cod_dep,
            cod_prov: regional.cod_prov,
            cod_reg: prog.cod_reg,
            fecha_inicio: prog.fecha_inicio?.slice(0, 10) || '',
            fecha_fin: prog.fecha_fin?.slice(0, 10) || '',
            glosa: prog.glosa || '',
          });
        }
      }
      setModalForm({ tipo: 'editar', prog });
    } catch (error) {
      setToast({ mensaje: 'Error al preparar edición', tipo: 'error' });
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      if (modalForm.tipo === 'crear') {
        await programacionService.crear(formData);
        setToast({ mensaje: 'Programación creada exitosamente.', tipo: 'success' });
      } else {
        await programacionService.actualizar(modalForm.prog.id, formData);
        setToast({ mensaje: 'Programación actualizada.', tipo: 'success' });
      }
      cargarProgramaciones();
      setModalForm(null);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al guardar', tipo: 'error' });
    }
  };

  const ejecutarAccion = async () => {
    const { tipo, prog } = modalAccion;
    try {
      if (tipo === 'activar') await programacionService.activar(prog.id);
      else if (tipo === 'inactivar') await programacionService.inactivar(prog.id);
      else if (tipo === 'eliminar') await programacionService.eliminar(prog.id);
      setToast({ mensaje: `Programación ${tipo === 'activar' ? 'activada' : tipo === 'inactivar' ? 'inactivada' : 'eliminada'}`, tipo: 'success' });
      cargarProgramaciones();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  // Paginación
  const totalProgramaciones = programaciones.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalProgramaciones / registrosPorPagina);
  const programacionesPaginadas = registrosPorPagina === 'todos'
    ? programaciones
    : programaciones.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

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
        <h2 className="text-2xl font-bold text-gray-800">Programación de Carnetización</h2>
        <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
          + Nueva Programación
        </button>
      </div>

      <ProgramacionesFilters
        filtros={filtros}
        regionalesFiltro={regionalesFiltro}
        estados={estados}
        onFilterChange={handleFiltroChange}
      />

      <ProgramacionesTable
        programaciones={programacionesPaginadas}
        loading={loading}
        estados={estados}
        onEditar={handleEditar}
        onAccion={(tipo, prog) => setModalAccion({ tipo, prog })}
      />

      <Paginador
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        registrosPorPagina={registrosPorPagina}
        onPaginaChange={handlePaginaChange}
        onRegistrosPorPaginaChange={handleRegistrosPorPaginaChange}
      />

      <ProgramacionFormModal
        modalForm={modalForm}
        formData={formData}
        setFormData={setFormData}
        departamentos={departamentos}
        provinciasForm={provincias}       // el hook devuelve 'provincias' y 'regionales'
        regionalesForm={regionales}
        onClose={() => setModalForm(null)}
        onSubmit={handleSubmitForm}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={`Confirmar ${modalAccion?.tipo || ''}`}
        message={`¿Está seguro de ${modalAccion?.tipo || ''} esta programación?`}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}