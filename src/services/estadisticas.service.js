import api from './api';

export const estadisticasService = {
  obtenerDashboard: () => api.get('/estadisticas/dashboard'),
    obtenerEstadisticasSolicitudes: () => api.get('/estadisticas/solicitudes'),
obtenerTodasRegionales: () => api.get('/estadisticas/regionales'),
obtenerComunidadesPorRegional: (codReg) => api.get(`/estadisticas/regionales/${codReg}/comunidades`),
};