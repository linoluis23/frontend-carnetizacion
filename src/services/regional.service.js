import api from './api';

export const regionalService = {
  listar: (params = {}) => api.get('/regionales', { params }),
  obtener: (id) => api.get(`/regionales/${id}`),
    obtenerPorCodigo: (codReg) => api.get(`/regionales/codigo/${codReg}`), // ← NUEVO

};