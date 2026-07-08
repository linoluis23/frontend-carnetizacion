/*import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});*/


import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
   // port: 3000,                // opcional: cambia el puerto a 3000
    hmr: false,                // desactiva el Hot Module Replacement (evita el error de WebSocket)
    //watch: {
    //  usePolling: true,        // usa polling para detectar cambios (más estable en Windows)
    //},
  },
});