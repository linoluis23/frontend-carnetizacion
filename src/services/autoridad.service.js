import api from './api';

export const autoridadService = {
  listar: (params) => api.get('/autoridades', { params }),
  obtener: (id) => api.get(`/autoridades/${id}`),
  crear: (data) => api.post('/autoridades', data),
  actualizar: (id, data) => api.put(`/autoridades/${id}`, data),
  activar: (id) => api.put(`/autoridades/${id}/activar`),
  inactivar: (id, fecha_fin) => api.put(`/autoridades/${id}/inactivar`, fecha_fin ? { fecha_fin } : {}),
  suspender: (id) => api.put(`/autoridades/${id}/suspender`),
  eliminar: (id) => api.delete(`/autoridades/${id}`),
    //generarCertificado: (id, data) => api.post(`/autoridades/${id}/certificado`, data),
   //-- generarCertificado: (id, clavePublica) => api.post(`/autoridades/${id}/certificado`, { clave_publica: clavePublica }),
// src/services/autoridad.service.js
   // revocarCertificado: (Id) => api.put(`/certificados/${Id}/revocar`),
  //--obtenerCertificadoActivo: (autoridadId) => api.get(`/autoridades/${autoridadId}/certificado`),
  //--revocarCertificado: (certificadoId) => api.put(`/certificados/${certificadoId}/revocar`),
  obtenerUsuarioDeAutoridad: (autoridadId) => api.get(`/autoridades/${autoridadId}/usuario`),

    /*generarCertificado: (id, passphrase, config = {}) => {
    // Para descargar archivo, necesitamos responseType: 'blob'
    return api.post(`/autoridades/${id}/certificado`, { passphrase }, {
      ...config,
      responseType: 'blob'
    });
  },*/
 generarCertificado: (id, clavePublica) => api.post(`/autoridades/${id}/certificado`, { clave_publica: clavePublica }),
  obtenerCertificadoActivo: (id) => api.get(`/autoridades/${id}/certificado`),
  revocarCertificado: (id) => api.put(`/certificados/${id}/revocar`),
    obtenerPorUsuario: () => api.get('/autoridades/usuario/actual'),
  descargarCertificado: (id, passphrase) =>
    api.post(`/autoridades/${id}/certificado/descargar`, { passphrase }, {
      responseType: 'blob',
    }),

};