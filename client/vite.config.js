import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '');
  const apiTarget = `http://localhost:${env.PORT || 4000}`;

  return {
    plugins: [react()],
    preview: {
      allowedHosts: ['.e2b.app', 'localhost'],
    },
    server: {
      // Allow the sandbox preview host (*.e2b.app) in addition to localhost.
      allowedHosts: ['.e2b.app', 'localhost'],
      proxy: {
        '/api': { target: apiTarget, changeOrigin: true },
        '/uploads': { target: apiTarget, changeOrigin: true },
      },
    },
  };
});
