import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { formatearFecha } from './formatos';

export async function generarPDFCarnet(carnet) {
  const qrDataUrl = await QRCode.toDataURL(JSON.stringify({
    id: carnet.id,
    cod_socio: carnet.cod_socio,
    ci: carnet.documento_identidad,
  }), { width: 80, margin: 1 });

  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85, 54] });

  // Fondo verde esmeralda
  doc.setFillColor(5, 102, 62);
  doc.rect(0, 0, 85, 54, 'F');

  // Hojas de coca (vectoriales)
  doc.setFillColor(34, 139, 34);
  doc.ellipse(15, 27, 8, 4, 'F');
  doc.line(7, 27, 23, 27);
  doc.ellipse(72, 25, 6, 3, 'F');
  doc.line(66, 25, 78, 25);
  doc.ellipse(42, 8, 5, 2.5, 'F');
  doc.line(37, 8, 47, 8);

  // Título
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('ASOCIACIÓN DEPARTAMENTAL DE PRODUCTORES DE COCA', (85 - doc.getTextWidth('ASOCIACIÓN DEPARTAMENTAL DE PRODUCTORES DE COCA')) / 2, 10);
  doc.setFontSize(8);
  doc.text('(APEDCOCA - 2026)', 42, 14, { align: 'center' });

  // Foto y código persona
  if (carnet.foto) {
    try { doc.addImage(carnet.foto, 'JPEG', 54, 17, 22, 24); } catch (e) {}
  } else {
    doc.rect(54, 17, 22, 24);
    doc.text('Sin foto', 58, 30);
  }
  doc.setFontSize(5);
  doc.text(`Cód. Persona: ${carnet.cod_persona || ''}`, 54, 43);

  // Datos personales
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text(`${carnet.nombres} ${carnet.primer_apellido}`, 6, 20);
  if (carnet.segundo_apellido) {
    doc.setFontSize(6);
    doc.text(carnet.segundo_apellido, 6, 24);
  }
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text(`CI: ${carnet.documento_identidad}`, 6, 28);
  doc.text(`Cód. Socio: ${carnet.cod_socio}`, 6, 32);
  doc.text(`Regional: ${carnet.regional_descripcion || ''}`, 6, 35);
  doc.text(`Comunidad: ${carnet.comunidad_descripcion || ''}`, 6, 38);

  // QR
  if (qrDataUrl) doc.addImage(qrDataUrl, 'PNG', 6, 41, 12, 12);

  // Fechas
  doc.setFontSize(5);
  doc.text(`Emisión: ${formatearFecha(carnet.fecha_emision)}`, 50, 51);
  doc.text(`Vence: ${formatearFecha(carnet.fecha_vigencia)}`, 50, 53);

  return doc.output('datauristring');  // base64
}