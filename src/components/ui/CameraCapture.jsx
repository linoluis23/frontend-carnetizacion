// src/components/ui/CameraCapture.jsx
import { useState, useRef, useEffect } from 'react';

export function CameraCapture({ onCapture, onClose }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [cameraAvailable, setCameraAvailable] = useState(true);
  const fileInputRef = useRef(null);

  const startCamera = async () => {
    try {
      const constraints = { video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } };
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraAvailable(true);
      setError('');
    } catch (err) {
      console.warn('Cámara no disponible:', err.message);
      setCameraAvailable(false);
      setError('No se pudo acceder a la cámara. Puede subir una foto manualmente.');
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    };
  }, []);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      onCapture(dataUrl);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onCapture(reader.result);
        onClose();
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
      <div className="bg-white rounded-lg p-4 max-w-lg w-full">
        <h3 className="text-lg font-bold mb-2">Tomar foto</h3>
        {!cameraAvailable ? (
          <div className="text-center">
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={triggerFileInput}
              className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700"
            >
              Subir foto desde archivo
            </button>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline className="w-full rounded border" />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            <div className="flex justify-end space-x-2 mt-4">
              <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancelar</button>
              <button onClick={capture} className="px-4 py-2 bg-emerald-600 text-white rounded">Capturar</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}