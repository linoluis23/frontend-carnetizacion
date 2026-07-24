// src/pages/dashboard/solicitudes/CarnetModal.jsx
import { Modal } from '../../../components/ui/Modal';
import { formatearFecha } from '../../../utils/formatos';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';

export function CarnetModal({ isOpen, onClose, carnet }) {
  const handleDescargarPDF = async () => {
    // 1. Crear PDF con medidas exactas (85.60 x 53.98 mm)
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: [85.60, 53.98],
      compress: true,
    });

    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();

    // 2. Fondo: degradado o color sólido (usamos azul corporativo)
    doc.setFillColor(0, 70, 140); // Azul ADEPCOCA
    doc.rect(0, 0, w, h, 'F');

    // 3. Borde blanco (0.5 mm)
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.3);
    doc.rect(1, 1, w - 2, h - 2);

    // 4. Encabezado
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text('ASOCIACION DEPARTAMENTAL DE PRODUCTORES DE COCA', w / 2, 5.5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    //doc.setFontSize(5.5);
    //doc.text('DE PRODUCTORES DE COCA', w / 2, 8.5, { align: 'center' });
    //doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('ADEPCOCA', w / 2, 8, { align: 'center' });

    // 5. Título
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('CARNET DE PRODUCTOR', w / 2, 12, { align: 'center' });

    // 6. Línea separadora (doble)
    //doc.setDrawColor(200, 200, 255);
    //doc.setLineWidth(0.2);
    //doc.line(5, 18.5, w - 5, 18.5);
    //doc.line(5, 19, w - 5, 19);

    // 7. Foto (20 x 25 mm)
    const photoX = 4;
    const photoY = 20.5;
    const photoW = 20;
    const photoH = 25;
    if (carnet.foto) {
      try {
        doc.addImage(carnet.foto, 'JPEG', photoX, photoY, photoW, photoH);
      } catch (e) {
        // Si falla, dibujar un rectángulo gris
        doc.setFillColor(200, 200, 200);
        doc.rect(photoX, photoY, photoW, photoH, 'F');
        doc.setTextColor(100);
        doc.setFontSize(4);
        doc.text('Sin foto', photoX + photoW / 2, photoY + photoH / 2, { align: 'center' });
      }
    }

    // 8. Código persona (encima de la foto)
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(4.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`Código: ${carnet.cod_persona || 'N/A'}`, photoX, photoY - 1.5);

    // 9. Código socio (debajo de la foto)
    doc.setFontSize(4.5);
    doc.text(`Socio: ${carnet.cod_socio || 'N/A'}`, photoX, photoY + photoH + 2.5);

    // 10. Datos del productor (a la derecha de la foto)
    const textX = photoX + photoW + 2.5;
    let textY = 20.5;
    const lineHeight = 4.2;
    const fontSize = 5;
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', 'bold');

    const campos = [
      { label: 'Nombre:', value: `${carnet.nombres} ${carnet.primer_apellido} ${carnet.segundo_apellido || ''}`.trim() },
      { label: 'CI:', value: carnet.documento_identidad || '—' },
      { label: 'Nacimiento:', value: carnet.fecha_nacimiento || '—' },
      { label: 'Comunidad:', value: carnet.comunidad_descripcion || '—' },
      { label: 'Regional:', value: carnet.regional_descripcion || '—' },
      { label: 'Provincia:', value: carnet.provincia_descripcion || '—' },
    ];

    // Calcular ancho disponible para el texto
    const maxTextWidth = w - textX - 8;

    campos.forEach((campo) => {
      doc.setFont('helvetica', 'bold');
      doc.text(campo.label, textX, textY);
      const labelWidth = doc.getTextWidth(campo.label);
      doc.setFont('helvetica', 'normal');
      const valor = campo.value || '—';
      const valorAjustado = doc.splitTextToSize(valor, maxTextWidth - labelWidth - 1);
      doc.text(valorAjustado, textX + labelWidth + 0.5, textY);
      textY += lineHeight * (valorAjustado.length || 1);
    });

    // 11. Código QR (en la esquina inferior derecha)
    const qrSize = 16;
    const qrX = w - qrSize - 3;
    const qrY = h - qrSize - 8;

    // Datos para el QR (URL de verificación o ID de solicitud)
    const qrData = `https://adepcoca.org/verificar/${carnet.id || carnet.cod_persona}`;
    try {
      const qrImage = await QRCode.toDataURL(qrData, {
        errorCorrectionLevel: 'L',
        margin: 1,
        width: qrSize * 4, // para buena resolución
        color: { dark: '#000000', light: '#ffffff' },
      });
      doc.addImage(qrImage, 'PNG', qrX, qrY, qrSize, qrSize);
    } catch (e) {
      // Si falla el QR, dibujar un rectángulo
      doc.setFillColor(200, 200, 200);
      doc.rect(qrX, qrY, qrSize, qrSize, 'F');
    }

    // 12. Texto "Productor Registrado" y acreditación
    doc.setFontSize(3.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(200, 210, 255);
    doc.text('PRODUCTOR REGISTRADO', textX, h - 5.5);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(3.5);
    doc.setTextColor(180, 190, 220);
    doc.text('Acredita al titular como productor de hoja de coca.', textX, h - 2.8);

    // 13. Fechas de emisión y vigencia (en la parte inferior derecha)
    doc.setFontSize(4);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(200, 210, 255);
    const fechaEmision = carnet.fecha_emision ? formatearFecha(carnet.fecha_emision) : '';
    const fechaVigencia = carnet.fecha_vigencia ? formatearFecha(carnet.fecha_vigencia) : '';
    doc.text(`Emisión: ${fechaEmision}`, qrX, h - 1.5);
    doc.text(`Vence: ${fechaVigencia}`, qrX + qrSize + 2, h - 1.5);

    // 14. Guardar
    doc.save(`carnet_${carnet.cod_socio || 'productor'}.pdf`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Carnet de Productor" size="max-w-md">
      {carnet && (
        <div className="space-y-4">
          {/* Vista previa (similar al PDF pero en HTML) */}
          <div className="bg-blue-800 text-white p-3 rounded-lg relative" style={{ maxWidth: '320px' }}>
            {/* ... vista previa simplificada ... */}
            <div className="flex items-start gap-2">
              {carnet.foto && (
                <img src={carnet.foto} alt="Foto" className="w-16 h-20 object-cover rounded border border-white" />
              )}
              <div className="flex-1 text-[9px] space-y-0.5">
                <p className="font-bold text-[10px]">ADEPCOCA</p>
                <p><span className="font-bold">Nombre:</span> {carnet.nombres} {carnet.primer_apellido}</p>
                <p><span className="font-bold">CI:</span> {carnet.documento_identidad}</p>
                <p><span className="font-bold">Comunidad:</span> {carnet.comunidad_descripcion}</p>
                <p className="text-[7px] text-blue-300">Código: {carnet.cod_persona}</p>
              </div>
            </div>
            <div className="text-[7px] text-blue-300 mt-1 flex justify-between">
              <span>Emisión: {formatearFecha(carnet.fecha_emision)}</span>
              <span>Vence: {formatearFecha(carnet.fecha_vigencia)}</span>
            </div>
          </div>

          {carnet.pdf_carnet && (
  <div>
    <iframe src={`data:application/pdf;base64,${carnet.pdf_carnet}`} className="w-full h-64" />
    <button onClick={() => descargarPDF(carnet.pdf_carnet)} className="...">
      Descargar Carnet
    </button>
  </div>
)}
        </div>
      )}
    </Modal>
  );
}