import api from './api';

export const estadisticasService = {
  obtenerDashboard: () => api.get('/estadisticas/dashboard'),
};