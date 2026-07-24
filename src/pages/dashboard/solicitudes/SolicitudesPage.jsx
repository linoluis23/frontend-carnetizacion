// src/pages/dashboard/solicitudes/SolicitudesPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { solicitudService } from '../../../services/solicitud.service';
import { regionalService } from '../../../services/regional.service';
import { comunidadService } from '../../../services/comunidad.service';
import { parametroService } from '../../../services/parametro.service';
import { SolicitudesFilters } from './SolicitudesFilters';
import { SolicitudesTable } from './SolicitudesTable';
import { SolicitudFormModal } from './SolicitudFormModal';
import { CarnetModal } from './CarnetModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { Paginador } from '../../../components/ui/Paginador';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { Modal } from '../../../components/ui/Modal';

export function SolicitudesPage() {
  const { usuario } = useAuth();
  const { showToast } = useToast();

  // Estados principales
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

  
  // Formulario (creación/edición)
  const [modalForm, setModalForm] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formData, setFormData] = useState({
    persona_id: '',
    aval_comunidad: false,
    aval_regional: false,
    aval_otros: false,
    fecha_vigencia: '',
    observaciones: '',
    programacion_id: null,
  });
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreview, setFotoPreview] = useState(null);

  // Acciones
  const [modalAccion, setModalAccion] = useState(null);
  const [modalCarnet, setModalCarnet] = useState(null);
  const [toast, setToast] = useState(null);

  // Verificación de firmas
  const [verificacion, setVerificacion] = useState(null);
  const [modalVerificacion, setModalVerificacion] = useState(false);

  // Vista preliminar
  const [modalPrevisualizar, setModalPrevisualizar] = useState(false);
  const [pdfPrevisualizacion, setPdfPrevisualizacion] = useState(null);
  const [solicitudPrevisualizar, setSolicitudPrevisualizar] = useState(null);

  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);

  // Cargar estados y regionales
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

  // Cargar comunidades por regional (para filtro)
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

  // Manejadores de filtros
  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  // Selección masiva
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

  // ==========================
  // FORMULARIO (CREAR / EDITAR)
  // ==========================
  const handleCrear = () => {
    setEditando(null);
    setFormData({
      persona_id: '',
      aval_comunidad: false,
      aval_regional: false,
      aval_otros: false,
      fecha_vigencia: '',
      observaciones: '',
      programacion_id: null,
    });
    setFotoFile(null);
    setFotoPreview(null);
    setModalForm(true);
  };

  const handleEditar = (solicitud) => {
      console.log('📝 Editando solicitud:', solicitud);
      setEditando(solicitud);
      setFormData({
      persona_id: solicitud.persona_id || '',
      aval_comunidad: solicitud.aval_comunidad || false,
      aval_regional: solicitud.aval_regional || false,
      aval_otros: solicitud.aval_otros || false,
      fecha_vigencia: solicitud.fecha_vigencia || '',
      observaciones: solicitud.observaciones || '',
      programacion_id: solicitud.programacion_id || null,
    });
    //setFotoPreview(solicitud.foto || null);
      if (solicitud.foto) {
    setFotoPreview(solicitud.foto);
  } else {
    setFotoPreview(null);
  }
    setFotoFile(null);
    setModalForm(true); // Reutilizamos el mismo modal
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();

    // Validaciones
    if (!formData.persona_id) {
      setToast({ mensaje: 'Debe seleccionar una persona.', tipo: 'error' });
      return;
    }

    // La foto solo es obligatoria en creación (si no hay foto existente)
    if (!editando && !fotoFile) {
      setToast({ mensaje: 'Debe subir una foto del solicitante.', tipo: 'error' });
      return;
    }

    const fd = new FormData();
    fd.append('persona_id', formData.persona_id);
    fd.append('aval_comunidad', formData.aval_comunidad);
    fd.append('aval_regional', formData.aval_regional);
    fd.append('aval_otros', formData.aval_otros);
    if (editando) {
      fd.append('programacion_id', editando.programacion_id);
    }
    if (formData.fecha_vigencia && formData.fecha_vigencia.trim() !== '') {
      fd.append('fecha_vigencia', formData.fecha_vigencia);
    }
    if (formData.observaciones) fd.append('observaciones', formData.observaciones);
    if (fotoFile) fd.append('foto', fotoFile);

    try {
      if (editando) {
        await solicitudService.actualizar(editando.id, fd);
        setToast({ mensaje: 'Solicitud actualizada exitosamente.', tipo: 'success' });
        setEditando(null);
      } else {
        await solicitudService.crear(fd);
        setToast({ mensaje: 'Solicitud creada exitosamente.', tipo: 'success' });
        setModalForm(false);
      }
      cargarSolicitudes();
      setModalForm(false);
    } catch (error) {
      const mensaje = error.response?.data?.mensaje || error.response?.data?.errores?.[0]?.msg || 'Error al guardar solicitud';
      setToast({ mensaje, tipo: 'error' });
    }
  };

  // ==========================
  // ACCIONES (aprobar, rechazar, emitir, reimprimir)
  // ==========================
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
        setModalCarnet(response.data.datos);
      } else if (tipo === 'reimprimir') {
        setModalCarnet(solicitud);
      }
      cargarSolicitudes();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  // ==========================
  // VERIFICACIÓN DE FIRMAS
  // ==========================
  const handleVerificarFirma = async (solicitud) => {
    try {
      const { data } = await solicitudService.verificarFirma(solicitud.id);
      setVerificacion(data.datos);
      setModalVerificacion(true);
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al verificar firma', tipo: 'error' });
    }
  };

  // ==========================
  // VISTA PRELIMINAR
  // ==========================
  const handlePrevisualizar = async (solicitud) => {
    try {
      const response = await solicitudService.previsualizar(solicitud.id);
      const pdfBase64 = response.data.datos?.pdf_base64;
      if (pdfBase64) {
        setPdfPrevisualizacion(`data:application/pdf;base64,${pdfBase64}`);
        setSolicitudPrevisualizar(solicitud);
        setModalPrevisualizar(true);
      } else {
        setToast({ mensaje: 'No se pudo generar la vista preliminar.', tipo: 'error' });
      }
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al generar vista preliminar', tipo: 'error' });
    }
  };

  // ==========================
  // FIRMA MASIVA
  // ==========================
  const handleFirmaMasiva = async () => {
    if (seleccionados.length === 0) {
      setToast({ mensaje: 'Seleccione al menos una solicitud', tipo: 'error' });
      return;
    }
    // Aquí iría la lógica de firma masiva (se puede reutilizar la de FirmarSolicitudModal)
    // Por ahora, solo mostramos un mensaje.
    setToast({ mensaje: 'Firma masiva aún no implementada.', tipo: 'warning' });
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
          <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">
            + Nueva Solicitud
          </button>
          {seleccionados.length > 0 && (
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
        seleccionados={seleccionados}
        onToggleSeleccion={toggleSeleccion}
        onSeleccionarTodos={seleccionarTodos}
        onAccion={(tipo, solicitud) => setModalAccion({ tipo, solicitud })}
        onEmitir={(solicitudId) => {
          setModalAccion({ tipo: 'emitir', solicitud: { id: solicitudId } });
        }}
        onVerCarnet={(solicitud) => setModalCarnet(solicitud)}
        onRefresh={cargarSolicitudes}
        onVerificarFirma={handleVerificarFirma}
        onEditar={handleEditar}
        onPrevisualizar={handlePrevisualizar}
      />

      {/* Modales */}
      {modalVerificacion && verificacion && (
        <Modal
          isOpen={modalVerificacion}
          onClose={() => setModalVerificacion(false)}
          title="Verificación de Firmas"
          size="max-w-2xl"
        >
          {/* Contenido del modal... */}
        </Modal>
      )}

      {modalPrevisualizar && pdfPrevisualizacion && (
        <Modal
          isOpen={modalPrevisualizar}
          onClose={() => setModalPrevisualizar(false)}
          title="Vista Preliminar del Carnet"
          size="max-w-4xl"
        >
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm text-yellow-700">
              ⚠️ Esta es una vista preliminar <strong>no oficial</strong>. El carnet no ha sido firmado ni emitido.
              {solicitudPrevisualizar && (
                <span className="block mt-1 text-xs">
                  Solicitud #{solicitudPrevisualizar.id} - {solicitudPrevisualizar.nombres} {solicitudPrevisualizar.primer_apellido}
                </span>
              )}
            </div>
            <iframe
              src={pdfPrevisualizacion}
              className="w-full h-[500px] border rounded"
              title="Vista preliminar del carnet"
            />
            <div className="flex justify-end">
              <button
                onClick={() => setModalPrevisualizar(false)}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cerrar
              </button>
            </div>
          </div>
        </Modal>
      )}

      {modalForm && (
        <SolicitudFormModal
          isOpen={modalForm}
          onClose={() => {
            setModalForm(false);
            setEditando(null);
          }}
          formData={formData}
          setFormData={setFormData}
          fotoFile={fotoFile}
          setFotoFile={setFotoFile}
          fotoPreview={fotoPreview}
          setFotoPreview={setFotoPreview}
          onSubmit={handleSubmitForm}
          modo={editando ? 'editar' : 'crear'}
          editData={editando}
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

      <Paginador
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        registrosPorPagina={registrosPorPagina}
        onPaginaChange={handlePaginaChange}
        onRegistrosPorPaginaChange={handleRegistrosPorPaginaChange}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}