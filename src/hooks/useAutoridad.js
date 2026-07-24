// src/hooks/useAutoridad.js
import { useState, useEffect } from 'react';
import { autoridadService } from '../services/autoridad.service';
import { useAuth } from './useAuth';

export function useAutoridad() {
  const { usuario } = useAuth();
  const [autoridad, setAutoridad] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tieneCertificado, setTieneCertificado] = useState(false);

  useEffect(() => {
    if (!usuario) {
      setLoading(false);
      return;
    }
    const cargarAutoridad = async () => {
      try {
        const { data } = await autoridadService.obtenerPorUsuario();
        if (data && data.datos) {
          setAutoridad(data.datos);
          setTieneCertificado(data.datos.tiene_certificado || false);
        }
      } catch (error) {
        console.warn('No se encontró autoridad para el usuario', error);
        setTieneCertificado(false);
      } finally {
        setLoading(false);
      }
    };
    cargarAutoridad();
  }, [usuario]);

  return { autoridad, loading, tieneCertificado };
}