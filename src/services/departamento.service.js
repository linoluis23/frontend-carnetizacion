import api from './api';

export const departamentoService = {
  listar: (params = {}) => api.get('/departamentos', { params }),
  obtener: (id) => api.get(`/departamentos/${id}`),
};