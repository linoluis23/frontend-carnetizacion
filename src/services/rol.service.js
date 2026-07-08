import api from './api';

export const rolService = {
  listar: () => api.get('/roles'),
  obtener: (id) => api.get(`/roles/${id}`),
  crear: (data) => api.post('/roles', data),
  actualizar: (id, data) => api.put(`/roles/${id}`, data),
  activar: (id) => api.put(`/roles/${id}/activar`),
  inactivar: (id) => api.put(`/roles/${id}/inactivar`),
};