import api from './api';

export const solicitudService = {
  listar: (params) => api.get('/solicitudes', { params }),
  obtener: (id) => api.get(`/solicitudes/${id}`),
  crear: (formData) => api.post('/solicitudes', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  /*
  actualizar: (id, data, foto = null) => {
    if (foto) {
      // Si hay foto, usar FormData
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key]);
        }
      });
      formData.append('foto', foto);
      return api.put(`/solicitudes/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } else {
      // Sin foto, enviar JSON
      return api.put(`/solicitudes/${id}`, data);
    }
  },*/

  actualizar: (id, formData) => {
  return api.put(`/solicitudes/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
},
  //firmar: (id, data) => api.post(`/solicitudes/${id}/firmar`, data),
    firmar: (id, tipoFirma, firmaHash) => api.post(`/solicitudes/${id}/firmar`, { tipoFirma, firmaHash }),
    //verificarFirma: (data) => api.post('/solicitudes/verificar-firma', data),
  aprobar: (id) => api.put(`/solicitudes/${id}/aprobar`),
  rechazar: (id) => api.put(`/solicitudes/${id}/rechazar`),
  //emitir: (id) => api.put(`/solicitudes/${id}/emitir`),
  //emitir: (id, carnetPdf) => api.put(`/solicitudes/${id}/emitir`, { carnet_pdf: carnetPdf }),
  //emitir: (id, pdfBase64) => api.put(`/solicitudes/${id}/emitir`, { pdf_base64: pdfBase64 }),
emitir: (id) => api.put(`/solicitudes/${id}/emitir`),
  //firmaMasiva: (ids, tipoFirma) => api.post('/solicitudes/firma-masiva', { solicitudes_ids: ids, tipo_firma: tipoFirma }),
  firmaMasiva: (solicitudes, tipoFirma) => api.post('/solicitudes/firma-masiva', { solicitudes, tipoFirma }),
  guardarPDF: (id, pdfBase64) => api.put(`/solicitudes/${id}/pdf`, { pdf_base64: pdfBase64 }),
  obtenerCarnetPdf: (id) => api.get(`/solicitudes/${id}/carnet-pdf`),
    firmarConP12: (id, formData) =>
    api.post(`/solicitudes/${id}/firmar-con-p12`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },}),
  verificarFirma: (id) => api.get(`/solicitudes/${id}/verificar-firma2`),
      firmarConPem: (id, tipoFirma, privateKeyPem) =>
    api.post(`/solicitudes/${id}/firmar-con-pem`, { tipoFirma, privateKeyPem }),

      previsualizar: (id) => api.get(`/solicitudes/${id}/previsualizar`),

};