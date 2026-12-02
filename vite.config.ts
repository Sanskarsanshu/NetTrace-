import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  base: '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normId = id.replace(/\\/g, '/');
          if (/\/node_modules\/(?:react|react-dom|scheduler)\//.test(normId)) {
            return 'vendor-react';
          }
          if (/\/node_modules\/(?:react-isokit|zod)\//.test(normId)) {
            return 'vendor-isokit';
          }
          if (normId.includes('/node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
          if (normId.includes('/components/ui/lan-gateway-diagram')) {
            return 'diagram-lan-gateway';
          }
          if (normId.includes('/components/ui/dns-resolver-diagram')) {
            return 'diagram-dns-resolver';
          }
          if (normId.includes('/components/ui/networks-hosts-cidr-diagram')) {
            return 'diagram-networks-cidr';
          }
          if (normId.includes('/lessons/')) {
            const match = normId.match(/\/lessons\/([^/.]+)/);
            if (match) return `lesson-${match[1]}`;
          }
        },
      },
    },
  },
});
