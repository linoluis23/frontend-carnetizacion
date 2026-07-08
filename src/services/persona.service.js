import api from './api';

export const personaService = {
  listar: (params = {}) => api.get('/personas', { params }),
  obtener: (id) => api.get(`/personas/${id}`),
  crear: (data) => api.post('/personas', data),
  actualizar: (id, data) => api.put(`/personas/${id}`, data),
  eliminar: (id) => api.delete(`/personas/${id}`),
  activar: (id) => api.put(`/personas/${id}/activar`),
  obtenerFotoDeUsuario: (id) => api.get(`/usuarios/${id}/foto`), // si reutilizas el endpoint de usuarios para foto
  subirFoto: (id, formData) => api.post(`/usuarios/${id}/foto`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
   // buscar: (termino) => api.get('/personas', { params: { nombres: termino } }),
  buscar: (termino) => api.get('/personas', { params: { q: termino } }),
  firmaMasiva: (data) => api.post('/solicitudes/firma-masiva', data),

  }),
  eliminarFoto: (id) => api.delete(`/usuarios/${id}/foto`),
   cargaMasiva: (personas) => api.post('/personas/carga-masiva', personas),
   obtenerHistorial: (id) => api.get(`/personas/${id}/historial`),
};