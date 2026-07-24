import { useEffect } from 'react';

export function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bg = type === 'success' ? 'bg-green-600' : 'bg-red-600';
    const displayMessage = message || 'Error';

  return (
    <div className={`fixed bottom-5 right-5 ${bg} text-white px-5 py-3 rounded-lg shadow-lg z-50`}>
      {message}
    </div>
  );
}