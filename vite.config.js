import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dellicioStorePlugin } from './server/storePlugin';

export default defineConfig({
  plugins: [react(), dellicioStorePlugin()],
  server: {
    host: true,
    port: 2811,
    strictPort: true,
    allowedHosts: ['dellicio.in', 'www.dellicio.in', '.dellicio.in', 'delicio.cyberpunk.co.in', 'localhost', '127.0.0.1'],
  },
  preview: {
    host: true,
    port: 2811,
    strictPort: true,
    allowedHosts: ['dellicio.in', 'www.dellicio.in', '.dellicio.in', 'delicio.cyberpunk.co.in', 'localhost', '127.0.0.1'],
  },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
