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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export function ComunidadesPage() {
  // Listas para selects
  const [departamentos, setDepartamentos] = useState([]);
  const [provinciasForm, setProvinciasForm] = useState([]);
  const [regionalesForm, setRegionalesForm] = useState([]);
  const [provinciasFiltro, setProvinciasFiltro] = useState([]);
  const [regionalesFiltro, setRegionalesFiltro] = useState([]);
  const [estados, setEstados] = useState({});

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
  const [toast, setToast] = useState(null);

  // Paginación
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(5);

  // Cargas iniciales (departamentos, provincias filtro, estados)
  useEffect(() => {
    const cargar = async () => {
      try {
        const { data } = await departamentoService.listar();
        setDepartamentos(data.datos || []);
        const { data: provData } = await provinciaService.listar();
        setProvinciasFiltro(provData.datos || []);
        const { data: estData } = await parametroService.obtenerPorGrupo('ESTADO');
        setEstados(estData.datos || {});
      } catch (error) {
        console.error('Error cargando datos iniciales', error);
      }
    };
    cargar();
  }, []);

  // Regionales del filtro dependen de provincia seleccionada
  useEffect(() => {
    const cargar = async () => {
      try {
        if (filtro.cod_prov) {
          const { data } = await regionalService.listar({ cod_prov: filtro.cod_prov });
          setRegionalesFiltro(data.datos || []);
        } else {
          const { data } = await regionalService.listar();
          setRegionalesFiltro(data.datos || []);
        }
      } catch (error) {
        console.error('Error cargando regionales filtro', error);
      }
    };
    cargar();
  }, [filtro.cod_prov]);

  // Cargar comunidades con filtros
  const cargarComunidades = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filtro.cod_prov) params.cod_prov = filtro.cod_prov;
      if (filtro.cod_reg) params.cod_reg = filtro.cod_reg;
      if (filtro.estado) params.estado = filtro.estado;
      const { data } = await comunidadService.listar(params);
      setComunidades(data.datos || []);
      setPaginaActual(1);
    } catch (error) {
      setToast({ mensaje: 'Error al cargar comunidades', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filtro]);

  useEffect(() => { cargarComunidades(); }, [cargarComunidades]);

  // Paginación
  const totalComunidades = comunidades.length;
  const totalPaginas = registrosPorPagina === 'todos' ? 1 : Math.ceil(totalComunidades / registrosPorPagina);
  const comunidadesPaginadas = registrosPorPagina === 'todos'
    ? comunidades
    : comunidades.slice((paginaActual - 1) * registrosPorPagina, paginaActual * registrosPorPagina);

  const handlePaginaChange = (nuevaPagina) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) setPaginaActual(nuevaPagina);
  };

  const handleRegistrosPorPaginaChange = (e) => {
    const valor = e.target.value;
    setRegistrosPorPagina(valor === 'todos' ? 'todos' : parseInt(valor));
    setPaginaActual(1);
  };

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltro(prev => {
      const newFilters = { ...prev, [name]: value };
      if (name === 'cod_prov') newFilters.cod_reg = '';
      return newFilters;
    });
  };

  const cargarProvincias = useCallback(async (codDep) => {
    if (!codDep) { setProvinciasForm([]); return; }
    try {
      const { data } = await provinciaService.listar({ cod_dep: codDep });
      setProvinciasForm(data.datos || []);
    } catch (error) { console.error('Error cargando provincias', error); }
  }, []);

  const cargarRegionalesPorProvincia = useCallback(async (codProv) => {
    if (!codProv) { setRegionalesForm([]); return; }
    try {
      const { data } = await regionalService.listar({ cod_prov: codProv });
      setRegionalesForm(data.datos || []);
    } catch (error) { console.error('Error cargando regionales', error); }
  }, []);

  const handleCrear = () => {
    setFormData({ cod_dep: '', cod_prov: '', cod_reg: '', cod_com: '', descripcion: '', descripcion_corta: '' });
    setProvinciasForm([]);
    setRegionalesForm([]);
    setModalForm({ tipo: 'crear' });
  };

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

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        cod_reg: formData.cod_reg,
        cod_com: formData.cod_com,
        descripcion: formData.descripcion,
        descripcion_corta: formData.descripcion_corta,
      };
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
      setToast({ mensaje: error.response?.data?.mensaje || 'Error al guardar', tipo: 'error' });
    }
  };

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

  const exportarPDF = () => {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Reporte de Comunidades', 14, 20);
  doc.setFontSize(10);
  doc.text(`Fecha: ${new Date().toLocaleDateString('es-BO')}`, 14, 28);

  const headers = [['Código', 'Descripción', 'Regional', 'Estado']];
  const data = comunidades.map(com => [
    com.cod_com,
    com.descripcion,
    com.descripcion_regional || `Reg. ${com.cod_reg}`,
    estados[com.estado] || com.estado,
  ]);

  autoTable(doc, {
    head: headers,
    body: data,
    startY: 35,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [4, 120, 87] },
  });

  doc.save(`comunidades_${new Date().toISOString().slice(0, 10)}.pdf`);
};

const exportarExcel = () => {
  const dataParaExcel = comunidades.map(com => ({
    'Código': com.cod_com,
    'Descripción': com.descripcion,
    'Regional': com.descripcion_regional || `Reg. ${com.cod_reg}`,
    'Estado': estados[com.estado] || com.estado,
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataParaExcel);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Comunidades');
  XLSX.writeFile(workbook, `comunidades_${new Date().toISOString().slice(0, 10)}.xlsx`);
};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Comunidades l</h2>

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
</div>

        <button onClick={handleCrear} className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center space-x-2">
          <span>+</span><span>Nueva Comunidad</span>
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
      />

      {/* Paginación */}
      <div className="bg-white rounded-lg shadow p-4 flex flex-col sm:flex-row justify-between items-center">
        <div className="flex items-center space-x-2 mb-2 sm:mb-0">
          <span className="text-sm text-gray-600">Mostrar</span>
          <select
            value={registrosPorPagina}
            onChange={handleRegistrosPorPaginaChange}
            className="border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value="todos">Todos</option>
          </select>
          <span className="text-sm text-gray-600">registros</span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => handlePaginaChange(paginaActual - 1)}
            disabled={paginaActual === 1}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
          >
            Anterior
          </button>
          {registrosPorPagina !== 'todos' && Array.from({ length: totalPaginas }, (_, i) => i + 1).map(pagina => (
            <button
              key={pagina}
              onClick={() => handlePaginaChange(pagina)}
              className={`px-3 py-1 border rounded-md text-sm ${pagina === paginaActual ? 'bg-emerald-600 text-white' : 'border-gray-300 hover:bg-gray-100'}`}
            >
              {pagina}
            </button>
          ))}
          <button
            onClick={() => handlePaginaChange(paginaActual + 1)}
            disabled={paginaActual === totalPaginas || registrosPorPagina === 'todos'}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>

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