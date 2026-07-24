export const storage = {
  setToken(token) {
    localStorage.setItem('token', token);
  },
  getToken() {
    return localStorage.getItem('token');
  },
  removeToken() {
    localStorage.removeItem('token');
  },
  setUsuario(usuario) {
    localStorage.setItem('usuario', JSON.stringify(usuario));
  },
  getUsuario() {
    const u = localStorage.getItem('usuario');
    return u ? JSON.parse(u) : null;
  },
  removeUsuario() {
    localStorage.removeItem('usuario');
  },
  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },
};
/*
// src/utils/storage.js
const TOKEN_KEY = 'token';
const USUARIO_KEY = 'usuario';

export const storage = {
  setToken: (token) => sessionStorage.setItem(TOKEN_KEY, token),
  getToken: () => sessionStorage.getItem(TOKEN_KEY),
  removeToken: () => sessionStorage.removeItem(TOKEN_KEY),
  setUsuario: (usuario) => sessionStorage.setItem(USUARIO_KEY, JSON.stringify(usuario)),
  getUsuario: () => {
    const data = sessionStorage.getItem(USUARIO_KEY);
    return data ? JSON.parse(data) : null;
  },
  removeUsuario: () => sessionStorage.removeItem(USUARIO_KEY),
  clear: () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USUARIO_KEY);
  },
};

*/