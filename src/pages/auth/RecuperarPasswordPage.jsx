import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export function RecuperarPasswordPage() {
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [step, setStep] = useState(1); // 1 = email, 2 = código y password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/usuarios/solicitar-reset', { email });
      // Pasar al siguiente paso inmediatamente
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al solicitar el código.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestablecer = async (e) => {
    e.preventDefault();
    setError('');
    if (nuevaPassword !== confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/usuarios/resetear-password', {
        email,
        codigo,
        password: nuevaPassword,
        confirmarPassword,
      });
      setMensajeExito('Contraseña actualizada correctamente. Será redirigido al login.');
      setTimeout(() => {
        window.location.href = '/login';
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al restablecer la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-800 to-yellow-700">
      <div className="bg-white/90 backdrop-blur-sm p-8 rounded-lg shadow-2xl w-full max-w-md">
        <div className="text-center mb-6">
          <h2 className="!text-3xl !font-bold !text-emerald-700">Mi Empresa S.A.</h2>
          <p className="text-gray-500 mt-1">Recuperar Contraseña</p>
        </div>

        {mensajeExito ? (
          <div className="text-center p-4 bg-green-100 text-green-800 rounded">
            {mensajeExito}
          </div>
        ) : (
          <>
            {step === 1 && (
              <form onSubmit={handleSolicitarCodigo}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
                  <div className="mt-1 relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="usuario@empresa.com"
                      className="pl-10 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                      required
                    />
                  </div>
                </div>

                {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {loading ? 'Enviando...' : 'Solicitar Código'}
                </button>

                <div className="mt-4 text-center">
                  <Link to="/login" className="text-sm text-emerald-700 hover:underline">
                    Volver al inicio de sesión
                  </Link>
                </div>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleRestablecer}>
                <p className="text-sm text-gray-600 mb-4">
                  Hemos enviado un código a <strong>{email}</strong>. Ingréselo junto con su nueva contraseña.
                </p>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">Código de verificación</label>
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="123456"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700">Nueva contraseña</label>
                  <input
                    type="password"
                    value={nuevaPassword}
                    onChange={(e) => setNuevaPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700">Confirmar contraseña</label>
                  <input
                    type="password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500"
                    required
                  />
                </div>

                {error && <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">{error}</div>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {loading ? 'Restableciendo...' : 'Restablecer Contraseña'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}