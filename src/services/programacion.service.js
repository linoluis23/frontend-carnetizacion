import api from './api';

export const programacionService = {
  listar: (params) => api.get('/programaciones', { params }),
  obtener: (id) => api.get(`/programaciones/${id}`),
  crear: (data) => api.post('/programaciones', data),
  actualizar: (id, data) => api.put(`/programaciones/${id}`, data),
  activar: (id) => api.put(`/programaciones/${id}/activar`),
  inactivar: (id) => api.put(`/programaciones/${id}/inactivar`),
  eliminar: (id) => api.delete(`/programaciones/${id}`),
};