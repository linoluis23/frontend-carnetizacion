import { useState, useEffect, useCallback } from 'react';
import { comunidadService } from '../../../services/comunidad.service';
import { regionalService } from '../../../services/regional.service';
import { departamentoService } from '../../../services/departamento.service';
import { provinciaService } from '../../../services/provincia.service';
import { parametroService } from '../../../services/parametro.service';
import { ComunidadesFilters } from './ComunidadesFilters';
import { ComunidadesTable } from './ComunidadesTable';
import { ComunidadFormModal } from './ComunidadFormModal';
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog';
import { Toast } from '../../../components/ui/Toast';
import { Paginador } from '../../../components/ui/Paginador';

export function ComunidadesPage() {
  // Listas para selects
  const [departamentos, setDepartamentos] = useState([]);
  const [provinciasForm, setProvinciasForm] = useState([]);
  const [regionalesForm, setRegionalesForm] = useState([]);
  const [provinciasFiltro, setProvinciasFiltro] = useState([]);
  const [regionalesFiltro, setRegionalesFiltro] = useState([]);
  const [estados, setEstados] = useState({});
const [error, setError] = useState(null);
const [toast, setToast] = useState(null);
  // Comunidades y filtros
  const [comunidades, setComunidades] = useState([]);
  const [filtro, setFiltro] = useState({ cod_prov: '', cod_reg: '', estado: '' });
  const [loading, setLoading] = useState(true);

  // Formulario
  const [modalForm, setModalForm] = useState(null);
  const [formData, setFormData] = useState({
    cod_dep: '', cod_prov: '', cod_reg: '', cod_com: '', descripcion: '', descripcion_corta: '',
  });

  const [modalAccion, setModalAccion] = useState(null);
  //const [toast, setToast] = useState(null);

  // Paginación y ordenamiento
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);
  const [orden, setOrden] = useState({ campo: 'descripcion', direccion: 'asc' });

  // ======================== CARGAS INICIALES ========================
  // Departamentos
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await departamentoService.listar();
        setDepartamentos(data.datos || []);
      } catch (error) {
        console.error('Error cargando departamentos', error);
      }
    };
    cargar();
  }, []);

  // Todas las provincias (para filtro)
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await provinciaService.listar();
        setProvinciasFiltro(data.datos || []);
      } catch (error) {
        console.error('Error cargando provincias filtro', error);
      }
    };
    cargar();
  }, []);

  // Regionales para el filtro: dependen de la provincia seleccionada
  useEffect(() => {
    const cargarRegionalesFiltro = async () => {
      try {
        if (filtro.cod_prov) {
          const { data } = await regionalService.listar({ cod_prov: filtro.cod_prov });
          setRegionalesFiltro(data.datos || []);
        } else {
          const { data } = await regionalService.listar();
          setRegionalesFiltro(data.datos || []);
        }
      } catch (error) {
        console.error('Error cargando regionales del filtro', error);
      }
    };
    cargarRegionalesFiltro();
  }, [filtro.cod_prov]);

  // Estados desde parámetros
  useEffect(() => {
    const cargarEstados = async () => {
      try {
        const { data } = await parametroService.obtenerPorGrupo('ESTADO');
        setEstados(data.datos || {});
      } catch (error) {
        console.error('Error cargando estados', error);
      }
    };
    cargarEstados();
  }, []);

  // Cargar provincias cuando cambia el departamento en el formulario
  const cargarProvincias = useCallback(async (codDep) => {
    if (!codDep) {
      setProvinciasForm([]);
      return;
    }
    try {
      const { data } = await provinciaService.listar({ cod_dep: codDep });
      setProvinciasForm(data.datos || []);
    } catch (error) {
      console.error('Error al cargar provincias', error);
      setToast({ mensaje: 'Error al cargar provincias', tipo: 'error' });
    }
  }, []);

  // Cargar regionales filtradas por provincia (para el formulario)
  const cargarRegionalesPorProvincia = useCallback(async (codProv) => {
    if (!codProv) {
      setRegionalesForm([]);
      return;
    }
    try {
      const { data } = await regionalService.listar({ cod_prov: codProv });
      setRegionalesForm(data.datos || []);
    } catch (error) {
      console.error('Error cargando regionales por provincia', error);
    }
  }, []);

  // ======================== COMUNIDADES ========================
  const cargarComunidades = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtro.cod_prov) params.cod_prov = filtro.cod_prov;
      if (filtro.cod_reg) params.cod_reg = filtro.cod_reg;
      if (filtro.estado) params.estado = filtro.estado;
      const { data } = await comunidadService.listar(params);
      setComunidades(data.datos || []);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar comunidades', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtro]);

  useEffect(() => {
    cargarComunidades();
  }, [cargarComunidades]);

  // ======================== MANEJADORES ========================
  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltro(prev => {
      const newFilters = { ...prev, [name]: value };
      if (name === 'cod_prov') {
        newFilters.cod_reg = '';
      }
      return newFilters;
    });
  };

  const handleCrear = () => {
    setFormData({ cod_dep: '', cod_prov: '', cod_reg: '', cod_com: '', descripcion: '', descripcion_corta: '' });
    setProvinciasForm([]);
    setRegionalesForm([]);
    setModalForm({ tipo: 'crear' });
  };

  // Editar: reconstruir la cadena de selección a partir de la comunidad
  const handleEditar = async (comunidad) => {
    try {
      const { data: regData } = await regionalService.obtenerPorCodigo(comunidad.cod_reg);
      const regional = regData.datos;
      const { data: provData } = await provinciaService.obtenerPorCodigo(regional.cod_prov);
      const provincia = provData.datos;
      const { data: provsData } = await provinciaService.listar({ cod_dep: provincia.cod_dep });
      setProvinciasForm(provsData.datos || []);
      const { data: regsData } = await regionalService.listar({ cod_prov: regional.cod_prov });
      setRegionalesForm(regsData.datos || []);

      setFormData({
        cod_dep: provincia.cod_dep,
        cod_prov: regional.cod_prov,
        cod_reg: comunidad.cod_reg,
        cod_com: comunidad.cod_com,
        descripcion: comunidad.descripcion,
        descripcion_corta: comunidad.descripcion_corta || '',
      });
      setModalForm({ tipo: 'editar', comunidad });
    } catch (error) {
      setToast({ mensaje: 'Error al preparar edición.', tipo: 'error' });
    }
  };
/*
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        cod_reg: formData.cod_reg,
        cod_com: formData.cod_com,
        descripcion: formData.descripcion,
        descripcion_corta: formData.descripcion_corta,
      };
        console.log('📤 Enviando datos:', data);

      if (modalForm.tipo === 'crear') {
        await comunidadService.crear(payload);
        setToast({ mensaje: 'Comunidad creada exitosamente.', tipo: 'success' });
      } else {
        await comunidadService.actualizar(modalForm.comunidad.id, payload);
        setToast({ mensaje: 'Comunidad actualizada.', tipo: 'success' });
      }
      cargarComunidades();
      setModalForm(null);
    } catch (error) {
          console.error('❌ Error:', error.response?.data);
  console.error('❌ Error completo:', error);
  console.error('❌ Response:', error.response);
  console.error('❌ Data:', error.response?.data);
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al guardar', tipo: 'error' });
    }
  };
*/

const handleSubmitForm = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError(null);

  const codReg = parseInt(formData.cod_reg, 10);
  const descripcion = formData.descripcion?.trim();
  const descripcionCorta = formData.descripcion_corta?.trim();

  if (!codReg || isNaN(codReg)) {
    setToast({ mensaje: 'Debe seleccionar una regional válida.', tipo: 'error' });
    setLoading(false);
    return;
  }

  if (!descripcion) {
    setToast({ mensaje: 'El campo "Nombre Comunidad" es obligatorio.', tipo: 'error' });
    setLoading(false);
    return;
  }

  const payload = {
    cod_reg: codReg,
    descripcion: descripcion,
  };

  if (descripcionCorta) {
    payload.descripcion_corta = descripcionCorta;
  }

  try {
    let response;

    // ✅ Aquí está la clave: distinguir entre creación y edición
    if (modalForm?.tipo === 'editar') {
      response = await comunidadService.actualizar(modalForm.comunidad.id, payload);
    } else {
      response = await comunidadService.crear(payload);
    }

    const data = response.data;

    if (data?.exito) {
      setToast({
        mensaje: modalForm?.tipo === 'editar'
          ? 'Comunidad actualizada exitosamente.'
          : 'Comunidad creada exitosamente.',
        tipo: 'success',
      });
      setModalForm(null); // ✅ Cerrar modal
      cargarComunidades(); // Recargar lista
    } else {
      setToast({ mensaje: data?.mensaje || 'Error al guardar', tipo: 'error' });
    }
  } catch (error) {
    const mensajeError =
      error.response?.data?.mensaje ||
      error.response?.data?.errores?.[0]?.msg ||
      error.message ||
      'Error al guardar la comunidad';
    setToast({ mensaje: mensajeError, tipo: 'error' });
    setError(mensajeError);
  } finally {
    setLoading(false);
  }
};



  // ======================== ACCIONES DE ESTADO ========================
  const ejecutarAccion = async () => {
    const { tipo, comunidad } = modalAccion;
    try {
      if (tipo === 'activar') {
        await comunidadService.activar(comunidad.id);
        setToast({ mensaje: 'Comunidad activada.', tipo: 'success' });
      } else if (tipo === 'inactivar') {
        await comunidadService.eliminar(comunidad.id);
        setToast({ mensaje: 'Comunidad eliminada (lógico).', tipo: 'success' });
      }
      cargarComunidades();
    } catch (error) {
      setToast({ mensaje: error.response?.data?.mensaje || 'Error', tipo: 'error' });
    } finally {
      setModalAccion(null);
    }
  };

  // ======================== ORDENAMIENTO ========================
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

  // ======================== DATOS ORDENADOS Y PAGINADOS ========================
  const comunidadesOrdenadas = [...comunidades].sort((a, b) => {
    let aVal = a[orden.campo] ?? '';
    let bVal = b[orden.campo] ?? '';
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();
    if (aVal < bVal) return orden.direccion === 'asc' ? -1 : 1;
    if (aVal > bVal) return orden.direccion === 'asc' ? 1 : -1;
    return 0;
  });

  const totalComunidades = comunidadesOrdenadas.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalComunidades / registrosPorPagina);
  const comunidadesPaginadas = registrosPorPagina === 'todos'
    ? comunidadesOrdenadas
    : comunidadesOrdenadas.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  const handlePaginaChange = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPaginaActual(nuevaPagina);
  };

  const handleRegistrosPorPaginaChange = (e) => {
    const valor = e.target.value;
    setRegistrosPorPagina(valor === 'todos' ? 'todos' : parseInt(valor));
    setPaginaActual(1);
  };

  // ======================== RENDER ========================
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Comunidades</h2>
        <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Nueva Comunidad</span>
        </button>
      </div>

      <ComunidadesFilters
        filtro={filtro}
        provinciasFiltro={provinciasFiltro}
        regionalesFiltro={regionalesFiltro}
        estados={estados}
        onFilterChange={handleFiltroChange}
      />

      <ComunidadesTable
        comunidades={comunidadesPaginadas}
        loading={loading}
        estados={estados}
        onEditar={handleEditar}
        onAccion={(tipo, com) => setModalAccion({ tipo, comunidad: com })}
        orden={orden}
        onOrdenChange={handleOrdenChange}
        renderOrdenIcon={renderOrdenIcon}
      />

      <Paginador
        paginaActual={paginaActual}
        totalPaginas={totalPaginas}
        registrosPorPagina={registrosPorPagina}
        onPaginaChange={handlePaginaChange}
        onRegistrosPorPaginaChange={handleRegistrosPorPaginaChange}
      />

      <ComunidadFormModal
        modalForm={modalForm}
        formData={formData}
        departamentos={departamentos}
        provinciasForm={provinciasForm}
        regionalesForm={regionalesForm}
        onClose={() => setModalForm(null)}
        onSubmit={handleSubmitForm}
        onFieldChange={(campo, valor) => setFormData(prev => ({ ...prev, [campo]: valor }))}
        onDepartamentoChange={(codDep) => {
          setFormData(prev => ({ ...prev, cod_dep: codDep, cod_prov: '', cod_reg: '' }));
          cargarProvincias(codDep);
          setRegionalesForm([]);
        }}
        onProvinciaChange={(codProv) => {
          setFormData(prev => ({ ...prev, cod_prov: codProv, cod_reg: '' }));
          cargarRegionalesPorProvincia(codProv);
        }}
      />

      <ConfirmDialog
        isOpen={!!modalAccion}
        onClose={() => setModalAccion(null)}
        onConfirm={ejecutarAccion}
        title={modalAccion?.tipo === 'activar' ? 'Confirmar activación' : 'Confirmar eliminación'}
        message={modalAccion?.tipo === 'activar' ? '¿Está seguro de activar esta comunidad?' : '¿Está seguro de eliminar (inactivar) esta comunidad?'}
      />

      {toast && <Toast message={toast.mensaje} type={toast.tipo} onClose={() => setToast(null)} />}
    </div>
  );
}