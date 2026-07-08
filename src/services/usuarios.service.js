import api from './api';

export const usuariosService = {
  listar: (params = {}) => api.get('/usuarios', { params }),
  obtener: (id) => api.get(`/usuarios/${id}`),
  crear: (data) => api.post('/usuarios/registro', data),
  actualizar: (id, data) => api.put(`/usuarios/${id}`, data),
  eliminar: (id) => api.delete(`/usuarios/${id}`),
  activar: (id) => api.put(`/usuarios/${id}/activar`),
  inactivar: (id) => api.put(`/usuarios/${id}/inactivar`),
  bloquear: (id, duracion) => api.put(`/usuarios/${id}/bloquear`, { duracion }),
  resetPassword: (id) => api.put(`/usuarios/${id}/resetear-password`, {}),
  obtenerFotoPropia: () => api.get('/usuarios/perfil/foto'),
  obtenerFotoDeUsuario: (id) => api.get(`/usuarios/${id}/foto`),
subirFoto: (id, formData) => api.post(`/usuarios/${id}/foto`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
}),
eliminarFoto: (id) => api.delete(`/usuarios/${id}/foto`),

};