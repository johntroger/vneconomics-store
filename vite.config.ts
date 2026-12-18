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
          if (id.includes('resources.en.json')) {
            return 'locale-resources-en';
          }
          if (id.includes('resources.zh.json')) {
            return 'locale-resources-zh';
          }
          if (id.includes('guides.en.json')) {
            return 'locale-guides-en';
          }
          if (id.includes('guides.zh.json')) {
            return 'locale-guides-zh';
          }
          if (
            (id.includes('src/data/tech-companies/') &&
              !id.includes('summary.ts') &&
              !id.includes('categories.ts')) ||
            id.includes('src/data/techCompanies.ts')
          ) {
            return 'tech-companies-database';
          }
          if (id.includes('src/data/')) {
            return 'library-database';
          }
        },
      },
    },
  },
});
