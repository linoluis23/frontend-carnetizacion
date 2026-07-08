import { useState, useEffect, useCallback } from 'react';
import { solicitudService } from '../../../services/solicitud.service';
import { regionalService } from '../../../services/regional.service';
import { comunidadService } from '../../../services/comunidad.service';
import { parametroService } from '../../../services/parametro.service';
import { usePermisos } from '../../../hooks/usePermisos';
import { SolicitudesFilters } from './SolicitudesFilters';
import { SolicitudesTable } from './SolicitudesTable';
import { SolicitudFormModal } from './SolicitudFormModal';
import { CarnetModal } from './CarnetModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { Paginador } from '../../../components/ui/Paginador';
import { generarPDFCarnet } from '../../../utils/carnetPDF';

export function SolicitudesPage() {
  const { tienePermiso } = usePermisos();

  const [solicitudes, setSolicitudes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    estado_solicitud: '',
    cod_reg: '',
    cod_com: '',
    q: '',
  });
  const [estadosSolicitud, setEstadosSolicitud] = useState({});
  const [regionales, setRegionales] = useState([]);
  const [comunidades, setComunidades] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);

  // Formulario
  const [modalForm, setModalForm] = useState(false);
  const [formData, setFormData] = useState({
    persona_id: '',
    aval_comunidad: false,
    aval_regional: false,
    aval_otros: false,
    fecha_vigencia: '',
    observaciones: '',
  });
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);

  // Acciones
  const [modalAccion, setModalAccion] = useState(null);
  const [modalCarnet, setModalCarnet] = useState(null);
  const [toast, setToast] = useState(null);

  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);

  // Cargar estados de solicitud y regionales al montar
  useEffect(() => {
    Promise.all([
      parametroService.obtenerPorGrupo('ESTADO_SOLICITUD'),
      regionalService.listar(),
    ])
      .then(([estRes, regRes]) => {
        setEstadosSolicitud(estRes.data.datos || {});
        setRegionales(regRes.data.datos || []);
      })
      .catch(() => {});
  }, []);

  // Cargar comunidades cuando se selecciona una regional
  useEffect(() => {
    if (filtros.cod_reg) {
      comunidadService.listar({ cod_reg: filtros.cod_reg })
        .then(res => setComunidades(res.data.datos || []))
        .catch(() => setComunidades([]));
    } else {
      setComunidades([]);
      setFiltros(prev => ({ ...prev, cod_com: '' }));
    }
  }, [filtros.cod_reg]);

  // Cargar solicitudes
  const cargarSolicitudes = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtros.estado_solicitud) params.estado_solicitud = filtros.estado_solicitud;
      if (filtros.cod_reg) params.cod_reg = filtros.cod_reg;
      if (filtros.cod_com) params.cod_com = filtros.cod_com;
      if (filtros.q) params.q = filtros.q;
      const { data } = await solicitudService.listar(params);
      setSolicitudes(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar solicitudes', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => { cargarSolicitudes(); }, [cargarSolicitudes]);

  // Manejar cambio de filtros
  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  // Funciones de selección masiva
  const toggleSeleccion = (id) => {
    setSeleccionados(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const seleccionarTodos = (e, idsPendientes) => {
    if (e.target.checked) {
      setSeleccionados(idsPendientes);
    } else {
      setSeleccionados([]);
    }
  };

  const handleFirmaMasiva = async () => {
    if (seleccionados.length === 0) {
      setToast({ mensaje: 'Seleccione al menos una solicitud', tipo: 'error' });
      return;
    }
    try {
      const { data } = await solicitudService.firmaMasiva(seleccionados, 'COMUNAL');
      setToast({
        mensaje: `Firma masiva completada: ${data.datos.exitos} exitosas, ${data.datos.errores.length} errores.`,
        tipo: data.datos.exitos > 0 ? 'success' : 'error',
      });
      if (data.datos.exitos > 0) {
        setSeleccionados([]);
        cargarSolicitudes();
      }
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error en firma masiva', tipo: 'error' });
    }
  };

  // Abrir formulario
  const handleCrear = () => {
    setFormData({
      persona_id: '',
      aval_comunidad: false,
      aval_regional: false,
      aval_otros: false,
      fecha_vigencia: '',
      observaciones: '',
    });
    setFotoFile(null);
    setFotoPreview(null);
    setModalForm(true);
  };

  // Guardar solicitud
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formData.persona_id) {
      setToast({ mensaje: 'Debe seleccionar una persona.', tipo: 'error' });
      return;
    }
    if (!fotoFile) {
      setToast({ mensaje: 'Debe subir una foto del solicitante.', tipo: 'error' });
      return;
    }

    const fd = new FormData();
    fd.append('persona_id', formData.persona_id);
    fd.append('aval_comunidad', formData.aval_comunidad);
    fd.append('aval_regional', formData.aval_regional);
    fd.append('aval_otros', formData.aval_otros);
    if (formData.fecha_vigencia) fd.append('fecha_vigencia', formData.fecha_vigencia);
    if (formData.observaciones) fd.append('observaciones', formData.observaciones);
    fd.append('foto', fotoFile);

    try {
      await solicitudService.crear(fd);
      setToast({ mensaje: 'Solicitud creada exitosamente.', tipo: 'success' });
      setModalForm(false);
      cargarSolicitudes();
    } catch (error) {
      const mensaje = error.response?.data?.mensaje || error.response?.data?.errores?.[0]?.msg || 'Error al crear solicitud';
      setToast({ mensaje, tipo: 'error' });
    }
  };

  // Acciones de estado (aprobar, rechazar, emitir)
const ejecutarAccion = async () => {
  const { tipo, solicitud } = modalAccion;
  try {
    if (tipo === 'aprobar') {
      await solicitudService.aprobar(solicitud.id);
      setToast({ mensaje: 'Solicitud aprobada.', tipo: 'success' });
    } else if (tipo === 'rechazar') {
      await solicitudService.rechazar(solicitud.id);
      setToast({ mensaje: 'Solicitud rechazada.', tipo: 'success' });
    } else if (tipo === 'emitir') {
      const response = await solicitudService.emitir(solicitud.id);
      setToast({ mensaje: 'Carnet emitido exitosamente.', tipo: 'success' });
      setModalCarnet(response.data.datos); // abre el modal
    } else if (tipo === 'reimprimir') {
      // Reimprimir: simplemente abre el modal con los datos de la solicitud
      setModalCarnet(solicitud);
    }
    cargarSolicitudes();
  } catch (error) {
    setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
  } finally {
    setModalAccion(null);
  }
};

  // Reimpresión (descarga el PDF almacenado)
  const handleReimprimir = (solicitud) => {
  if (!solicitud.pdf_carnet) return;
  const a = document.createElement('a');
  a.href = solicitud.pdf_carnet;
  a.download = `carnet_${solicitud.cod_socio || solicitud.id}.pdf`;
  a.click();
};

  // Paginación
  const totalSolicitudes = solicitudes.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalSolicitudes / registrosPorPagina);
  const solicitudesPaginadas = registrosPorPagina === 'todos'
    ? solicitudes
    : solicitudes.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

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
        <h2 className="text-2xl font-bold text-gray-800">Solicitudes de Carnetización</h2>
        <div className="flex items-center space-x-2">
          {tienePermiso('solicitudes:crear') && (
            <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
              + Nueva Solicitud
            </button>
          )}
          {tienePermiso('firmar_solicitud') && seleccionados.length > 0 && (
            <button onClick={handleFirmaMasiva} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              Firmar seleccionadas ({seleccionados.length})
            </button>
          )}
        </div>
      </div>

      <SolicitudesFilters
        filtros={filtros}
        estadosSolicitud={estadosSolicitud}
        regionales={regionales}
        comunidades={comunidades}
        onFilterChange={handleFiltroChange}
      />

      <SolicitudesTable
        solicitudes={solicitudesPaginadas}
        loading={loading}
        estadosSolicitud={estadosSolicitud}
        onAccion={(tipo, solicitud) => setModalAccion({ tipo, solicitud })}
        tienePermiso={tienePermiso}
        seleccionados={seleccionados}
        onToggleSeleccion={toggleSeleccion}
        onSeleccionarTodos={seleccionarTodos}
        onReimprimir={handleReimprimir}
      />

      <Paginador
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        registrosPorPagina={registrosPorPagina}
        onPaginaChange={handlePaginaChange}
        onRegistrosPorPaginaChange={handleRegistrosPorPaginaChange}
      />

      {modalForm && (
        <SolicitudFormModal
          isOpen={modalForm}
          onClose={() => setModalForm(false)}
          formData={formData}
          setFormData={setFormData}
          fotoFile={fotoFile}
          setFotoFile={setFotoFile}
          fotoPreview={fotoPreview}
          setFotoPreview={setFotoPreview}
          onSubmit={handleSubmitForm}
        />
      )}

     {modalCarnet && (
  <CarnetModal
    isOpen={!!modalCarnet}
    onClose={() => setModalCarnet(null)}
    carnet={modalCarnet}
  />
)}

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={`Confirmar ${modalAccion?.tipo || ''}`}
        message={`¿Está seguro de ${modalAccion?.tipo || ''} esta solicitud?`}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}