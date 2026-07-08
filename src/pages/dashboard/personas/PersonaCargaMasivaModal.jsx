import { useState, useRef } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { personaService } from '../../../services/persona.service';
import * as XLSX from 'xlsx';

export function PersonaCargaMasivaModal({ isOpen, onClose, onComplete, toast }) {
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

      if (jsonData.length < 2) {
        toast({ mensaje: 'El archivo debe contener al menos una fila de datos', tipo: 'error' });
        return;
      }

      const headers = jsonData[0].map(h => String(h).trim().toLowerCase());
      const columnMap = {
        'cod_com': 'cod_com',
        'cod_socio': 'cod_socio',
        'nombres': 'nombres',
        'primer_apellido': 'primer_apellido',
        'segundo_apellido': 'segundo_apellido',
        'tipo_socio': 'tipo_socio',
        'tipo_documento': 'tipo_documento',
        'documento_identidad': 'documento_identidad',
        'cod_complementario': 'cod_complementario',
        'lugar_nacimiento': 'lugar_nacimiento',
        'fecha_nacimiento': 'fecha_nacimiento',
        'estado_civil': 'estado_civil',
        'genero': 'genero',
        'celular': 'celular',
        'correo_electronico': 'correo_electronico',
        'direccion_domicilio': 'direccion_domicilio',
      };

      const personas = [];
      for (let i = 1; i < jsonData.length; i++) {
        const row = jsonData[i];
        const obj = {};
        for (let j = 0; j < headers.length; j++) {
          const key = columnMap[headers[j]];
          if (key) {
            obj[key] = row[j];
          }
        }
        if (obj.nombres && obj.primer_apellido) {
          personas.push(obj);
        }
      }

      if (personas.length === 0) {
        toast({ mensaje: 'No se encontraron filas válidas en el archivo', tipo: 'error' });
        return;
      }

      await personaService.cargaMasiva(personas);
      toast({ mensaje: `${personas.length} personas cargadas exitosamente`, tipo: 'success' });
      onComplete();
    } catch (error) {
  console.error('Error en carga masiva:', error);
  if (error.response?.data?.errores) {
    // Errores de validación campo por campo
    const errores = error.response.data.errores;
    const mensaje = errores.map(e => `${e.path}: ${e.msg}`).join('\n');
    toast({ mensaje, tipo: 'error' });
  } else {
    toast({ mensaje: error.response?.data?.mensaje || 'Error al procesar el archivo', tipo: 'error' });
  }
} finally {
      setLoading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Carga Masiva de Personas">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Seleccione un archivo Excel (.xlsx) con las columnas correspondientes.
        </p>
        <input
          type="file"
          accept=".xlsx, .xls"
          onChange={handleFileUpload}
          ref={fileRef}
          disabled={loading}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
        />
        {loading && <p className="text-sm text-center text-gray-500">Procesando archivo...</p>}
      </div>
    </Modal>
  );
}