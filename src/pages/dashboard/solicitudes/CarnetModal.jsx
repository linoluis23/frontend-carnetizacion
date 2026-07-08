import { Modal } from '../../../components/ui/Modal';
import { formatearFecha } from '../../../utils/formatos';
import jsPDF from 'jspdf';

export function CarnetModal({ isOpen, onClose, carnet }) {
  const handleDescargarPDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [85, 54],
    });

    // Fondo corporativo
    doc.setFillColor(26, 60, 110);
    doc.rect(0, 0, 85, 54, 'F');
    
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(1);
    doc.rect(2, 2, 81, 50);
    
    if (carnet.foto) {
      doc.addImage(carnet.foto, 'JPEG', 5, 8, 22, 28);
    }
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('MI EMPRESA S.A.', 30, 10);
    doc.setFontSize(6);
    doc.text('CARNET DE SOCIO', 30, 14);
    
    doc.setFontSize(7);
    doc.text(
      `Socio: ${carnet.nombres} ${carnet.primer_apellido}`,
      30,
      20
    );
    doc.text(`CI: ${carnet.documento_identidad}`, 30, 24);
    doc.text(`Cód. Socio: ${carnet.cod_socio}`, 30, 28);
    doc.text(`Comunidad: ${carnet.comunidad_descripcion || ''}`, 30, 32);
    
    doc.setFontSize(5);
    doc.text(`Emisión: ${formatearFecha(carnet.fecha_emision)}`, 5, 50);
    doc.text(
      `Vence: ${formatearFecha(carnet.fecha_vigencia)}`,
      85 - 35,
      50
    );
    
    doc.save(`carnet_${carnet.cod_socio}.pdf`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Carnet de Socio" size="max-w-md">
      {carnet && (
        <div className="space-y-4">
          {/* Vista previa */}
          <div className="bg-blue-900 text-white p-4 rounded-lg">
            <div className="flex items-start space-x-4">
              {carnet.foto && (
                <img
                  src={carnet.foto}
                  alt="Foto"
                  className="w-20 h-24 object-cover rounded"
                />
              )}
              <div className="flex-1">
                <h3 className="text-lg font-bold">ASOCIACION DEPARTAMENTAL DE PRODUCTORES DE COCA</h3>
                <p className="text-xs text-blue-200">CARNET DE SOCIO</p>
                <div className="mt-2 text-sm">
                  <p className="font-semibold">
                    {carnet.nombres} {carnet.primer_apellido}
                  </p>
                  <p className="text-xs text-blue-100">
                    {carnet.segundo_apellido}
                  </p>
                  <p className="text-xs mt-1">CI: {carnet.documento_identidad}</p>
                  <p className="text-xs">Cód. Socio: {carnet.cod_socio}</p>
                  <p className="text-xs">
                    Comunidad: {carnet.comunidad_descripcion}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex justify-between mt-2 text-[10px]">
              <span>Emisión: {formatearFecha(carnet.fecha_emision)}</span>
              <span>Vence: {formatearFecha(carnet.fecha_vigencia)}</span>
            </div>
          </div>
          
          <button
            onClick={handleDescargarPDF}
            className="w-full bg-emerald-600 text-white py-2 px-4 rounded hover:bg-emerald-700"
          >
            Descargar Carnet (PDF)
          </button>
        </div>
      )}
    </Modal>
  );
}