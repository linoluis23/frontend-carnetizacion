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