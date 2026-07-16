import api from './api';

export const obtenerPermisosDeRol = (rolId) => api.get(`/roles/${rolId}/permisos`);
export const asignarPermiso = (rolId, permisoId) => api.post(`/roles/${rolId}/permisos`, { permisoId });
export const removerPermiso = (rolId, permisoId) => api.delete(`/roles/${rolId}/permisos/${permisoId}`);