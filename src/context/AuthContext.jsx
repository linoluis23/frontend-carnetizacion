/*import { createContext, useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import api from '../services/api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permisos, setPermisos] = useState([]);

  const verificarSesion = useCallback(async () => {
    const token = storage.getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/usuarios/verificar-token');
      if (data.valido) {
        setUsuario(data.datos);
        storage.setUsuario(data.datos);
      } else {
        storage.clear();
        setUsuario(null);
      }
    } catch (error) {
      storage.clear();
      setUsuario(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verificarSesion();
  }, [verificarSesion]);

  const iniciarSesion = async (email, password) => {
    const { data } = await api.post('/usuarios/login', { email, password });
    storage.setToken(data.datos.token);
    storage.setUsuario(data.datos.usuario);
    setUsuario(data.datos.usuario);
      const { data: permisosData } = await api.get('/usuarios/permisos');
    setPermisos(permisosData.datos || []);
    return data.datos;
  };

  const cerrarSesion = () => {
    storage.clear();
    setUsuario(null);
  };

  const value = { usuario, loading, iniciarSesion, cerrarSesion };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}*/



import { createContext, useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import api from '../services/api';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permisos, setPermisos] = useState([]);  // ← NUEVO

  const verificarSesion = useCallback(async () => {
    const token = storage.getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/usuarios/verificar-token');
      if (data.valido) {
        setUsuario(data.datos);
        storage.setUsuario(data.datos);
        
        // Obtener permisos del usuario
        const { data: permisosData } = await api.get('/usuarios/permisos');
        setPermisos(permisosData.datos || []);
      } else {
        storage.clear();
        setUsuario(null);
        setPermisos([]);
      }
    } catch (error) {
      storage.clear();
      setUsuario(null);
      setPermisos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    verificarSesion();
  }, [verificarSesion]);

  const iniciarSesion = async (email, password) => {
    const { data } = await api.post('/usuarios/login', { email, password });
    storage.setToken(data.datos.token);
    storage.setUsuario(data.datos.usuario);
    setUsuario(data.datos.usuario);
    
    // Obtener permisos del usuario
    try {
      const { data: permisosData } = await api.get('/usuarios/permisos');
      setPermisos(permisosData.datos || []);
    } catch (error) {
      setPermisos([]);
    }
    
    return data.datos;
  };

  const cerrarSesion = () => {
    storage.clear();
    setUsuario(null);
    setPermisos([]);
  };

  const value = { usuario, loading, permisos, iniciarSesion, cerrarSesion };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}