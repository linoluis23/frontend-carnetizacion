import api from './api';

export const comunidadService = {
  listar: (params = {}) => api.get('/comunidades', { params }),
  obtener: (id) => api.get(`/comunidades/${id}`),
  crear: (data) => api.post('/comunidades', data),
  actualizar: (id, data) => api.put(`/comunidades/${id}`, data),
  eliminar: (id) => api.delete(`/comunidades/${id}`), // lógico
  activar: (id) => api.put(`/comunidades/${id}/activar`),
    obtenerPorCodigo: (codCom) => api.get(`/comunidades/codigo/${codCom}`),

};