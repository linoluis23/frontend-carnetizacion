import api from './api';

export const usuarioRolService = {
  asignarRol: (usuarioId, rolId) => api.post(`/usuarios/${usuarioId}/roles`, { rol_id: rolId }),
  desactivarAsignacion: (usuarioId, rolId) => api.delete(`/usuarios/${usuarioId}/roles/${rolId}`),
  //listarRolesDeUsuario: (usuarioId) => api.get(`/usuarios/${usuarioId}/roles`),
   listarRolesDeUsuario: (usuarioId, soloActivos = false) =>   api.get(`/usuarios/${usuarioId}/roles`, { params: { solo_activos: soloActivos } }),
  asignarRol: (usuarioId, rolId) => api.post(`/usuarios/${usuarioId}/roles`, { rol_id: rolId }),
  listarUsuariosDeRol: (rolId) => api.get(`/roles/${rolId}/usuarios`),
  desactivarAsignacion: (usuarioId, rolId) => api.delete(`/usuarios/${usuarioId}/roles/${rolId}`),

};