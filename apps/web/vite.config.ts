/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    // Allow ngrok tunnel hosts (free-tier subdomains rotate on every
    // restart, so the parent domain is allowlisted, not a single host).
    // Localhost/127.0.0.1 are always allowed by Vite implicitly.
    allowedHosts: ['.ngrok-free.dev'],
    proxy: {
      '/api': {
        target:
          loadEnv(mode, process.cwd(), 'VITE_API_URL').VITE_API_URL || 'http://localhost:4000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
}));
