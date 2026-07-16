import api from './api';

export const permisoService = {
  listar: () => api.get('/permisos'),
  obtener: (id) => api.get(`/permisos/${id}`),
  crear: (data) => api.post('/permisos', data),
  actualizar: (id, data) => api.put(`/permisos/${id}`, data),
  eliminar: (id) => api.delete(`/permisos/${id}`),
  eliminarMasivo: (ids) => api.delete('/permisos', { data: { ids } }),

    inactivar: (id) => api.patch(`/permisos/${id}/inactivar`),
  activar: (id) => api.patch(`/permisos/${id}/activar`),
};