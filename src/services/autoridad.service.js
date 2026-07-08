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
    generarCertificado: (id, clavePublica) => api.post(`/autoridades/${id}/certificado`, { clave_publica: clavePublica }),

};