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
import { obtenerClavePrivada } from '../../../services/secure-storage.service';
import { useAuth } from '../../../hooks/useAuth';
import { ImportarClaveModal } from './ImportarClaveModal';

import { regionalService } from '../../../services/regional.service'; // ✅ AGREGAR
import { provinciaService } from '../../../services/provincia.service'; // ✅ AGREGAR
import { comunidadService } from '../../../services/comunidad.service'; // ✅ AGREGAR

export function AutoridadesPage() {
  const { usuario } = useAuth();
  const [autoridades, setAutoridades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({ estado: '', cargo_id: '', cod_dep: '', nombres: '' });
  const [estadosAutoridad, setEstadosAutoridad] = useState({});
  const [cargos, setCargos] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [showImportarModal, setShowImportarModal] = useState(false);
const [autoridadParaImportar, setAutoridadParaImportar] = useState(null);


  const [modalForm, setModalForm] = useState(null);
  const [formData, setFormData] = useState({
    cargo_id: '', persona_id: '', cod_dep: '', cod_reg: '', cod_com: '',
    fecha_inicio: '', fecha_fin: '', glosa: '', estado: '',
  });
  const [busquedaPersona, setBusquedaPersona] = useState('');

  const [modalAccion, setModalAccion] = useState(null);
  const [modalInactivar, setModalInactivar] = useState(null);
  const [toast, setToast] = useState(null);
  const [modalCert, setModalCert] = useState(null);

  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);

  const [provinciasForm, setProvinciasForm] = useState([]);
const [regionalesForm, setRegionalesForm] = useState([]);
const [comunidadesForm, setComunidadesForm] = useState([]);

  // Hook de cadena geográfica
  const { departamentos, provincias, regionales, comunidades } = useCadenaGeografica(
    !!modalForm,
    formData.cod_dep,
    formData.cod_prov,
    formData.cod_reg
  );

  // Cargar datos iniciales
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

  // Cargar autoridades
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

  // Manejadores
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
/*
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
  };*/


  // src/pages/dashboard/autoridades/AutoridadesPage.jsx

const handleEditar = async (autoridad) => {
  try {
    // 1. Obtener la cadena geográfica
    let codDep = autoridad.cod_dep || '';
    let codProv = autoridad.cod_prov || '';
    let codReg = autoridad.cod_reg || '';
    let codCom = autoridad.cod_com || '';

    if (!codProv && codReg) {
      const { data: regData } = await regionalService.obtenerPorCodigo(codReg);
      if (regData?.datos) {
        codProv = regData.datos.cod_prov || '';
        if (codProv) {
          const { data: provData } = await provinciaService.obtenerPorCodigo(codProv);
          if (provData?.datos) {
            codDep = provData.datos.cod_dep || '';
          }
        }
      }
    }

    // 2. ✅ Cargar las listas (esperar a que terminen)
    let provs = [];
    let regs = [];
    let coms = [];

    if (codDep) {
      const { data } = await provinciaService.listar({ cod_dep: codDep });
      provs = data.datos || [];
    }
    if (codProv) {
      const { data } = await regionalService.listar({ cod_prov: codProv });
      regs = data.datos || [];
    }
    if (codReg) {
      const { data } = await comunidadService.listar({ cod_reg: codReg });
      coms = data.datos || [];
    }

    // 3. ✅ Establecer formData y listas
    setFormData({
      cargo_id: autoridad.cargo_id,
      persona_id: autoridad.persona_id,
      cod_dep: codDep,
      cod_prov: codProv,
      cod_reg: codReg,
      cod_com: codCom,
      fecha_inicio: autoridad.fecha_inicio?.slice(0, 10) || '',
      fecha_fin: autoridad.fecha_fin?.slice(0, 10) || '',
      glosa: autoridad.glosa || '',
      estado: autoridad.estado,
    });

    setProvinciasForm(provs);
    setRegionalesForm(regs);
    setComunidadesForm(coms);

    // 4. Mostrar persona
    setBusquedaPersona(`${autoridad.nombres} ${autoridad.primer_apellido} - ${autoridad.documento_identidad}`);

    // 5. ✅ Abrir el modal DESPUÉS de tener todo listo
    setModalForm({ tipo: 'editar', autoridad });
  } catch (error) {
    setToast({ mensaje: 'Error al preparar la edición.', tipo: 'error' });
    console.error('Error en handleEditar:', error);
  }
};

  const handleSubmitForm = async (e) => {
  e.preventDefault();
  const datos = { ...formData };
  if (!datos.fecha_fin) delete datos.fecha_fin;
  if (!datos.glosa) delete datos.glosa;
  if (!datos.estado) delete datos.estado;

  try {
    let response;
    if (modalForm.tipo === 'crear') {
      response = await autoridadService.crear(datos);
      setToast({ mensaje: response.data.mensaje || 'Autoridad creada exitosamente.', tipo: 'success' });
    } else {
      response = await autoridadService.actualizar(modalForm.autoridad.id, datos);
      setToast({ mensaje: response.data.mensaje || 'Autoridad actualizada exitosamente1.', tipo: 'success' });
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

  const handleImportarCertificado = (autoridad) => {
  setAutoridadParaImportar(autoridad);
  setShowImportarModal(true);
};

 const ejecutarAccion = async () => {
    const { tipo, autoridad } = modalAccion;
    if (autoridad.estado === 'ELI') {
      setToast({ mensaje: 'No se puede modificar una autoridad eliminada.', tipo: 'error' });
      setModalAccion(null);
      return;
    }
    try {
      let response;
      if (tipo === 'activar') {
        response = await autoridadService.activar(autoridad.id);
      } else if (tipo === 'suspender') {
        response = await autoridadService.suspender(autoridad.id);
      } else if (tipo === 'eliminar') {
        response = await autoridadService.eliminar(autoridad.id);
      }
      // ✅ Usar siempre response.data.mensaje del backend
      setToast({ mensaje: response?.data?.mensaje || 'Operación completada.', tipo: 'success' });
      cargarAutoridades();
    } catch (error) {
      // ✅ Usar siempre el mensaje del backend
       console.log('❌ Error completo:', error);
  console.log('📄 Response data:', error.response?.data);

      const mensaje = error.response?.data?.mensaje || 'Error al procesar la solicitud';
     // alert('🔍 Mensaje original: ' + mensaje);
      console.log('📤 Mensaje antes de setToast:', mensaje); 
      setToast({ mensaje, tipo: 'error' });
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
    const response = await autoridadService.inactivar(autoridad.id, fechaFin || null);
    setToast({ mensaje: response.data.mensaje || 'Autoridad inactivada exitosamente.', tipo: 'success' });
    cargarAutoridades();
  } catch (error) {
    setToast({ mensaje: error.response?.data?.mensaje || 'Error al inactivar', tipo: 'error' });
  } finally {
    setModalInactivar(null);
  }
};

  // Nuevo: Descargar clave privada
  const handleDescargarCertificado = async (autoridad) => {
    try {
      const encryptedPrivateKey = await obtenerClavePrivada(usuario.id);
      if (!encryptedPrivateKey) {
        setToast({ mensaje: 'No se encontró la clave privada para esta autoridad.', tipo: 'warning' });
        return;
      }
      const blob = new Blob([encryptedPrivateKey], { type: 'application/x-pem-file' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clave_privada_autoridad_${autoridad.id}.pem`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setToast({ mensaje: 'Clave privada descargada exitosamente.', tipo: 'success' });
    } catch (error) {
      setToast({ mensaje: 'Error al descargar la clave privada', tipo: 'error' });
      console.error(error);
    }
  };

  const handleGenerarCertificado = (autoridad) => {
    setModalCert(autoridad);
  };

  const handleRevocarCertificado = async (autoridad) => {
    if (!window.confirm(`¿Revocar el certificado de ${autoridad.nombres} ${autoridad.primer_apellido}?`)) return;
    try {
      // Obtener el certificado activo de la autoridad para obtener su ID
      // Primero obtener el certificado activo
      const { data } = await autoridadService.obtenerCertificadoActivo(autoridad.id);
      const certificadoId = data.datos.id;
      await autoridadService.revocarCertificado(certificadoId);
      setToast({ mensaje: 'Certificado revocado exitosamente', tipo: 'success' });
      cargarAutoridades(); // refrescar lista
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al revocar certificado', tipo: 'error' });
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
        onDescargarCertificado={handleDescargarCertificado}
        onRevocarCertificado={handleRevocarCertificado} 
        onEditar={handleEditar}
        onAccion={handleAccion}
        onImportarCertificado={handleImportarCertificado}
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
        //provinciasForm={provincias}
        //regionalesForm={regionales}
        //comunidadesForm={comunidades}
          provinciasForm={provinciasForm}
  regionalesForm={regionalesForm}
  comunidadesForm={comunidadesForm}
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
          onSuccess={cargarAutoridades}   // <--- Línea añadida
        setToast={setToast}
      />
<ImportarClaveModal
  isOpen={showImportarModal}
  onClose={() => {
    setShowImportarModal(false);
    setAutoridadParaImportar(null);
  }}
  onSuccess={() => {
    setToast({ mensaje: 'Certificado importado correctamente', tipo: 'success' });
    cargarAutoridades(); // refrescar la tabla
  }}
/>
      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}