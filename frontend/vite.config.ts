import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { ProxyOptions } from 'vite';
import { defineConfig } from 'vitest/config';

const BACKEND_URL = 'http://localhost:8080';

const dropBrowserOrigin: ProxyOptions['configure'] = (proxy) => {
  proxy.on('proxyReq', (proxyRequest) => {
    proxyRequest.removeHeader('origin');
  });
  proxy.on('proxyReqWs', (proxyRequest) => {
    proxyRequest.removeHeader('origin');
  });
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5180,
    strictPort: true,
    proxy: {
      '/api': {
        target: BACKEND_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure: dropBrowserOrigin,
      },
      '/ws': {
        target: BACKEND_URL,
        ws: true,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ws/, '/websocket'),
        configure: dropBrowserOrigin,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: {
      include: [/themes\.css/],
    },
  },
});
