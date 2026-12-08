import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

function copyToIndexHtml() {
  return {
    name: 'copy-app-to-index',
    closeBundle() {
      const appOut = path.resolve('dist/app.html');
      const distIndex = path.resolve('dist/index.html');
      if (fs.existsSync(appOut)) {
        fs.copyFileSync(appOut, distIndex);
      }
    }
  };
}

export default defineConfig({
  plugins: [react(), viteSingleFile(), copyToIndexHtml()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: 'app.html'
    }
  }
});
