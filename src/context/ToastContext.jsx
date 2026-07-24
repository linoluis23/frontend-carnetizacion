// src/context/ToastContext.jsx
import { createContext, useState, useContext } from 'react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = (mensaje, tipo = 'success') => {
    setToast({ mensaje, tipo });
    // Auto-limpiar después de 5 segundos
    setTimeout(() => setToast(null), 5000);
  };

  const hideToast = () => setToast(null);

  const value = {
    toast,
    showToast,
    hideToast,
    setToast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`fixed bottom-4 right-4 px-4 py-3 rounded shadow-lg text-white ${
          toast.tipo === 'success' ? 'bg-emerald-500' :
          toast.tipo === 'error' ? 'bg-red-500' :
          toast.tipo === 'warning' ? 'bg-yellow-500' :
          'bg-blue-500'
        }`}>
          <span>{toast.mensaje}</span>
          <button onClick={hideToast} className="ml-4 text-white hover:text-gray-200">×</button>
        </div>
      )}
    </ToastContext.Provider>
  );
}

// Hook personalizado para usar el Toast
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast debe ser usado dentro de un ToastProvider');
  }
  return context;
};