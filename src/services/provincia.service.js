import api from './api';

export const provinciaService = {
  listar: (params = {}) => api.get('/provincias', { params }),
  obtener: (id) => api.get(`/provincias/${id}`),
  obtenerPorCodigo: (codProv) => api.get(`/provincias/codigo/${codProv}`), // ← NUEVO

};