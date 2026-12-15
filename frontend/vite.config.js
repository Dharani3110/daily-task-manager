import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// in dev mode the api calls (/api/...) are forwarded to the express server
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
