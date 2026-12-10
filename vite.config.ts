import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Tách nội dung bài khỏi chỉ mục sàn /tai-nguyen (Claude Code phụ trách)
import { resourceSplitPlugin } from './scripts/lib/vite-resource-split.mjs';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [resourceSplitPlugin(), react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-router') || id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-icons';
            }
            // Firebase chỉ được import động (AuthContext, ReviewSection) nên chunk này tải sau
            if (id.includes('/firebase/') || id.includes('/@firebase/')) {
              return 'vendor-firebase';
            }
          }
          if (id.includes('src/data/')) {
            return 'library-database';
          }
        },
      },
    },
  },
});
