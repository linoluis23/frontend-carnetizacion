import api from './api';

export const cargoService = {
  listar: () => api.get('/cargos'),
};