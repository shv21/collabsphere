import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local development proxies to the local Express API. Set VITE_API_TARGET to
// point at a remote backend deliberately; never default to a deployed instance.
const apiTarget = process.env.VITE_API_TARGET || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/uploads': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
