import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export function usePermisos() {
  const { permisos } = useContext(AuthContext);
  
  const tienePermiso = (codigo) => {
    return permisos?.includes(codigo) || false;
  };
  
  return { permisos, tienePermiso };
}