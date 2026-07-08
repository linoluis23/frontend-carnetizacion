import api from './api';

export const solicitudService = {
  listar: (params) => api.get('/solicitudes', { params }),
  obtener: (id) => api.get(`/solicitudes/${id}`),
  crear: (formData) => api.post('/solicitudes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  firmar: (id, data) => api.post(`/solicitudes/${id}/firmar`, data),
  aprobar: (id) => api.put(`/solicitudes/${id}/aprobar`),
  rechazar: (id) => api.put(`/solicitudes/${id}/rechazar`),
  //emitir: (id) => api.put(`/solicitudes/${id}/emitir`),
  //emitir: (id, carnetPdf) => api.put(`/solicitudes/${id}/emitir`, { carnet_pdf: carnetPdf }),
  //emitir: (id, pdfBase64) => api.put(`/solicitudes/${id}/emitir`, { pdf_base64: pdfBase64 }),
emitir: (id) => api.put(`/solicitudes/${id}/emitir`),
  firmaMasiva: (ids, tipoFirma) => api.post('/solicitudes/firma-masiva', { solicitudes_ids: ids, tipo_firma: tipoFirma }),
  guardarPDF: (id, pdfBase64) => api.put(`/solicitudes/${id}/pdf`, { pdf_base64: pdfBase64 }),
  obtenerCarnetPdf: (id) => api.get(`/solicitudes/${id}/carnet-pdf`),
};