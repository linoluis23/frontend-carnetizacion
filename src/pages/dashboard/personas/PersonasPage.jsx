import { useState, useEffect, useCallback, useRef } from 'react';
import { personaService } from '../../../services/persona.service';
import { comunidadService } from '../../../services/comunidad.service';
import { regionalService } from '../../../services/regional.service';
import { provinciaService } from '../../../services/provincia.service';
import { parametroService } from '../../../services/parametro.service';
import { useCadenaGeografica } from '../../../hooks/useCadenaGeografica';
import { PersonasFilters } from './PersonasFilters';
import { PersonasTable } from './PersonasTable';
import { PersonaFormModal } from './PersonaFormModal';
import { PersonaFotoModal } from './PersonaFotoModal';
import { PersonaCargaMasivaModal } from './PersonaCargaMasivaModal';
import { PersonaHistorialModal } from './PersonaHistorialModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export function PersonasPage() {
  // Listas para filtros
  const [provinciasFiltro, setProvinciasFiltro] = useState([]);
  const [regionalesFiltro, setRegionalesFiltro] = useState([]);
  const [comunidadesFiltro, setComunidadesFiltro] = useState([]);

  // Parámetros
  const [estados, setEstados] = useState({});
  const [tiposSocio, setTiposSocio] = useState({});
  const [tiposDocumento, setTiposDocumento] = useState({});
  const [generos, setGeneros] = useState({});
  const [estadosCivil, setEstadosCivil] = useState({});

  // Datos principales
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({
    cod_prov: '',
    cod_reg: '',
    cod_com: '',
    estado: '',
    nombres: '',
  });

  // Paginación y ordenamiento
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);
  const [orden, setOrden] = useState({ campo: 'primer_apellido', direccion: 'asc' });

  // Modales y acciones
  const [modalForm, setModalForm] = useState(null);
  const [formData, setFormData] = useState(null);
  const [modalAccion, setModalAccion] = useState(null);
  const [modalFoto, setModalFoto] = useState(null);
  const [modalCargaMasiva, setModalCargaMasiva] = useState(false);
  const [modalHistorial, setModalHistorial] = useState(null);
  const [toast, setToast] = useState(null);

  // Estados para foto en formulario
  const [fotoFile, setFotoFile] = useState(null);
  const [fotoPreviewUrl, setFotoPreviewUrl] = useState(null);
  const fotoInputRef = useRef(null);

  // Hook de cadena geográfica para el formulario (activado solo cuando el modal está abierto)
  const {
    departamentos,
    provincias: provinciasForm,
    regionales: regionalesForm,
    comunidades: comunidadesForm,
  } = useCadenaGeografica(
    !!modalForm,
    formData?.cod_dep,
    formData?.cod_prov,
    formData?.cod_reg
  );

  // ======================== CARGAS INICIALES ========================
  useEffect(() => {
    const cargar = async () => {
      try {
        const [provRes, estRes, tipoSocRes, tipoDocRes, genRes, estCivRes] = await Promise.all([
          provinciaService.listar(),
          parametroService.obtenerPorGrupo('ESTADO'),
          parametroService.obtenerPorGrupo('TIPO_SOCIO'),
          parametroService.obtenerPorGrupo('TIPO_DOCUMENTO'),
          parametroService.obtenerPorGrupo('GENERO'),
          parametroService.obtenerPorGrupo('ESTADO_CIVIL'),   // ← nuevo

        ]);
        setEstadosCivil(estCivRes.data.datos || {});

        setProvinciasFiltro(provRes.data.datos || []);
        setEstados(estRes.data.datos || {});
        setTiposSocio(tipoSocRes.data.datos || {});
        setTiposDocumento(tipoDocRes.data.datos || {});
        setGeneros(genRes.data.datos || {});
      } catch (error) {
        console.error('Error cargando parámetros iniciales', error);
      }
    };
    cargar();
  }, []);

  // Cargar regionales del filtro cuando cambia provincia
  useEffect(() => {
    if (filtros.cod_prov) {
      regionalService.listar({ cod_prov: filtros.cod_prov })
        .then(res => setRegionalesFiltro(res.data.datos || []))
        .catch(() => setRegionalesFiltro([]));
    } else {
      setRegionalesFiltro([]);
    }
  }, [filtros.cod_prov]);

  // Cargar comunidades del filtro cuando cambia regional
  useEffect(() => {
    if (filtros.cod_reg) {
      comunidadService.listar({ cod_reg: filtros.cod_reg })
        .then(res => setComunidadesFiltro(res.data.datos || []))
        .catch(() => setComunidadesFiltro([]));
    } else {
      setComunidadesFiltro([]);
    }
  }, [filtros.cod_reg]);

  // Cargar personas con filtros
  const cargarPersonas = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtros.cod_prov) params.cod_prov = filtros.cod_prov;
      if (filtros.cod_reg) params.cod_reg = filtros.cod_reg;
      if (filtros.cod_com) params.cod_com = filtros.cod_com;
      if (filtros.estado) params.estado = filtros.estado;
      if (filtros.nombres) params.nombres = filtros.nombres;
      const { data } = await personaService.listar(params);
      setPersonas(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar personas', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => { cargarPersonas(); }, [cargarPersonas]);

  // ======================== ORDENAMIENTO ========================
  const personasOrdenadas = [...personas].sort((a, b) => {
    let aVal = a[orden.campo] ?? '';
    let bVal = b[orden.campo] ?? '';
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();
    if (aVal < bVal) return orden.direccion === 'asc' ? -1 : 1;
    if (aVal > bVal) return orden.direccion === 'asc' ? 1 : -1;
    return 0;
  });

  // ======================== PAGINACIÓN ========================
  const totalPersonas = personasOrdenadas.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalPersonas / registrosPorPagina);
  const personasPaginadas = registrosPorPagina === 'todos'
    ? personasOrdenadas
    : personasOrdenadas.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  const handlePaginaChange = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPaginaActual(nuevaPagina);
  };

  const handleRegistrosPorPaginaChange = (e) => {
    const valor = e.target.value;
    setRegistrosPorPagina(valor === 'todos' ? 'todos' : parseInt(valor));
    setPaginaActual(1);
  };

  const handleOrdenChange = (campo) => {
    setOrden(prev => ({
      campo,
      direccion: prev.campo === campo && prev.direccion === 'asc' ? 'desc' : 'asc',
    }));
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

  // ======================== MANEJADORES DE FILTROS ========================
  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => {
      const newFilters = { ...prev, [name]: value };
      if (name === 'cod_prov') {
        newFilters.cod_reg = '';
        newFilters.cod_com = '';
      } else if (name === 'cod_reg') {
        newFilters.cod_com = '';
      }
      return newFilters;
    });
  };

  // ======================== FORMULARIO CREAR/EDITAR ========================
  const handleCrear = () => {
    setFormData({
      cod_dep: '', cod_prov: '', cod_reg: '', cod_com: '', cod_socio: '',
      nombres: '', primer_apellido: '', segundo_apellido: '',
      //tipo_socio: Object.keys(tiposSocio)[0] || 'TIT',
      tipo_socio: tiposSocio.hasOwnProperty('TIT') ? 'TIT' : Object.keys(tiposSocio)[0] || 'TIT',

      tipo_documento: Object.keys(tiposDocumento)[0] || 'CI',
      documento_identidad: '', cod_complementario: '',
      lugar_nacimiento: '', fecha_nacimiento: '', estado_civil: '',
      genero: Object.keys(generos)[0] || 'M',
      celular: '', correo_electronico: '', direccion_domicilio: '',
    });
    setModalForm({ tipo: 'crear' });
  };

  const handleEditar = async (persona) => {
    let fechaNacimiento = '';
    if (persona.fecha_nacimiento) {
      const fecha = new Date(persona.fecha_nacimiento);
      if (!isNaN(fecha.getTime())) {
        fechaNacimiento = fecha.toISOString().split('T')[0];
      }
    }
    setFormData({
      cod_dep: persona.cod_dep || '',
      cod_prov: persona.cod_prov || '',
      cod_reg: persona.cod_reg || '',
      cod_com: persona.cod_com,
      cod_socio: persona.cod_socio,
      nombres: persona.nombres,
      primer_apellido: persona.primer_apellido,
      segundo_apellido: persona.segundo_apellido || '',
      tipo_socio: persona.tipo_socio,
      tipo_documento: persona.tipo_documento,
      documento_identidad: persona.documento_identidad,
      cod_complementario: persona.cod_complementario || '',
      lugar_nacimiento: persona.lugar_nacimiento || '',
      fecha_nacimiento: fechaNacimiento,
      estado_civil: persona.estado_civil || '',
      genero: persona.genero,
      celular: persona.celular || '',
      correo_electronico: persona.correo_electronico || '',
      direccion_domicilio: persona.direccion_domicilio || '',
    });

    setModalForm({ tipo: 'editar', persona });
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      if (modalForm.tipo === 'crear') {
        await personaService.crear(formData);
        setToast({ mensaje: 'Persona creada exitosamente.', tipo: 'success' });
      } else {
        await personaService.actualizar(modalForm.persona.id, formData);
        setToast({ mensaje: 'Persona actualizada.', tipo: 'success' });
      }
      cargarPersonas();
      setModalForm(null);
    } catch (error) {
  let mensaje = 'Error al guardar persona';
  if (error.response?.data?.errores) {
    // Errores de validación campo por campo
    mensaje = error.response.data.errores.map(e => `${e.path}: ${e.msg}`).join('\n');
  } else if (error.response?.data?.mensaje) {
    mensaje = error.response.data.mensaje;
  } else if (error.message) {
    mensaje = error.message;
  }
  setToast({ mensaje, tipo: 'error' });
}
  };

  // ======================== ACCIONES DE ESTADO ========================
  const ejecutarAccion = async () => {
    const { tipo, persona } = modalAccion;
    try {
      if (tipo === 'activar') {
        await personaService.activar(persona.id);
        setToast({ mensaje: 'Persona activada.', tipo: 'success' });
      } else if (tipo === 'inactivar') {
        await personaService.eliminar(persona.id);
        setToast({ mensaje: 'Persona eliminada (lógico).', tipo: 'success' });
      }
      cargarPersonas();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  // ======================== FOTO ========================
  const handleVerFoto = (persona) => {
    setModalFoto({ persona });
  };

  // ======================== HISTORIAL ========================
  const handleVerHistorial = (persona) => {
    setModalHistorial({ persona });
  };

  // ======================== CARGA MASIVA ========================
  const handleCargaMasiva = () => setModalCargaMasiva(true);
  const handleCargaMasivaComplete = () => {
    setModalCargaMasiva(false);
    cargarPersonas();
  };

  // ======================== EXPORTACIONES ========================
  const exportarPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(14);
    doc.text('Reporte de Personas', 14, 15);
    doc.setFontSize(9);
    doc.text(`Fecha: ${new Date().toLocaleDateString('es-BO')}`, 14, 22);

    const headers = [['Nombres', 'Apellidos', 'CI', 'Cód. Socio', 'Comunidad', 'Estado']];
    const data = personas.map(p => [
      p.nombres,
      `${p.primer_apellido} ${p.segundo_apellido || ''}`,
      `${p.tipo_documento} ${p.documento_identidad}${p.cod_complementario ? ' ' + p.cod_complementario : ''}`,
      p.cod_socio,
      p.comunidad_descripcion || `Cód. ${p.cod_com}`,
      estados[p.estado] || p.estado,
    ]);

    autoTable(doc, {
      head: headers,
      body: data,
      startY: 30,
      styles: { fontSize: 7, cellPadding: 1.5 },
      headStyles: { fillColor: [4, 120, 87] },
    });

    doc.save(`personas_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const exportarExcel = () => {
    const dataParaExcel = personas.map(p => ({
      'Nombres': p.nombres,
      'Primer Apellido': p.primer_apellido,
      'Segundo Apellido': p.segundo_apellido || '',
      'Documento': `${p.tipo_documento} ${p.documento_identidad}`,
      'Complemento': p.cod_complementario || '',
      'Cód. Socio': p.cod_socio,
      'Comunidad': p.comunidad_descripcion || `Cód. ${p.cod_com}`,
      'Estado': estados[p.estado] || p.estado,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataParaExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Personas');
    XLSX.writeFile(workbook, `personas_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // ======================== RENDER ========================
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Personas</h2>
        <div className="flex items-center space-x-2">
          <button onClick={exportarPDF} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>PDF</span>
          </button>
          <button onClick={exportarExcel} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Excel</span>
          </button>
          <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
            <span>+</span><span>Nueva Persona</span>
          </button>
          <button onClick={handleCargaMasiva} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
            <span>📤</span><span>Cargar Excel</span>
          </button>
        </div>
      </div>

      <PersonasFilters
        filtros={filtros}
        provinciasFiltro={provinciasFiltro}
        regionalesFiltro={regionalesFiltro}
        comunidadesFiltro={comunidadesFiltro}
        estados={estados}
        onFilterChange={handleFiltroChange}
      />

      <PersonasTable
        personas={personasPaginadas}
        loading={loading}
        estados={estados}
        orden={orden}
        onOrdenChange={handleOrdenChange}
        renderOrdenIcon={renderOrdenIcon}
        onEditar={handleEditar}
        onAccion={(tipo, persona) => setModalAccion({ tipo, persona })}
        onVerFoto={handleVerFoto}
        onVerHistorial={handleVerHistorial}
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
          {registrosPorPagina !== 'todos' && Array.from({ length: totalPaginas }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => handlePaginaChange(p)} className={`px-3 py-1 border rounded-md text-sm ${p === paginaActual ? 'bg-emerald-600 text-white' : 'border-gray-300 hover:bg-gray-100'}`}>{p}</button>
          ))}
          <button onClick={() => handlePaginaChange(paginaActual + 1)} disabled={paginaActual === totalPaginas || registrosPorPagina === 'todos'} className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50">Siguiente</button>
        </div>
      </div>

      <PersonaFormModal
        modalForm={modalForm}
        formData={formData}
        tiposSocio={tiposSocio}
        tiposDocumento={tiposDocumento}
        generos={generos}
        estadosCivil={estadosCivil}
        departamentos={departamentos}
        provinciasForm={provinciasForm}
        regionalesForm={regionalesForm}
        comunidadesForm={comunidadesForm}
        onClose={() => setModalForm(null)}
        onSubmit={handleSubmitForm}
        onFieldChange={(campo, valor) => setFormData(prev => ({ ...prev, [campo]: valor }))}
      />

      <PersonaFotoModal
        isOpen={!!modalFoto}
        persona={modalFoto?.persona}
        onClose={() => setModalFoto(null)}
      />

      <PersonaCargaMasivaModal
        isOpen={modalCargaMasiva}
        onClose={() => setModalCargaMasiva(false)}
        onComplete={handleCargaMasivaComplete}
        toast={setToast}
      />

      <PersonaHistorialModal
        isOpen={!!modalHistorial}
        persona={modalHistorial?.persona}
        onClose={() => setModalHistorial(null)}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={modalAccion?.tipo === 'activar' ? 'Confirmar activación' : 'Confirmar eliminación'}
        message={modalAccion?.tipo === 'activar' ? '¿Está seguro de activar esta persona?' : '¿Está seguro de eliminar (inactivar) esta persona?'}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}