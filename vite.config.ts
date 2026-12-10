import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('/three/')) return 'vendor-three-core';
          if (id.includes('@react-three') || id.includes('three-stdlib')) return 'vendor-r3f';
          if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
          if (id.includes('katex')) return 'vendor-katex';
          if (id.includes('lucide-react')) return 'vendor-icons';
          return undefined;
        },
      },
    },
  },
});
