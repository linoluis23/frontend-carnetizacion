import { useState, useEffect } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { personaService } from '../../../services/persona.service';

export function PersonaFotoModal({ isOpen, persona, onClose }) {
  const [foto, setFoto] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && persona) {
      setLoading(true);
      personaService.obtenerFoto(persona.id)
        .then(res => setFoto(res.data.datos?.foto || null))
        .catch(() => setFoto(null))
        .finally(() => setLoading(false));
    }
  }, [isOpen, persona]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Foto de ${persona?.nombres} ${persona?.primer_apellido}`}>
      <div className="text-center">
        {loading ? (
          <p className="text-gray-500">Cargando...</p>
        ) : foto ? (
          <img src={foto} alt="Foto" className="mx-auto max-h-96 rounded shadow" />
        ) : (
          <div className="py-8 text-gray-400">No tiene foto asignada</div>
        )}
      </div>
    </Modal>
  );
}