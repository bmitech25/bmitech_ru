import { defineConfig } from 'vite';
import { resolve } from 'path';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join } from 'path';

// Custom plugin to copy content directory
function copyContentPlugin() {
  return {
    name: 'copy-content',
    writeBundle() {
      // Copy content directory
      const srcDir = join(__dirname, 'src', 'content');
      const destDir = join(__dirname, 'web', 'content');
      
      function copyDir(src, dest) {
        mkdirSync(dest, { recursive: true });
        const entries = readdirSync(src, { withFileTypes: true });
        
        for (const entry of entries) {
          const srcPath = join(src, entry.name);
          const destPath = join(dest, entry.name);
          
          if (entry.isDirectory()) {
            copyDir(srcPath, destPath);
          } else {
            copyFileSync(srcPath, destPath);
          }
        }
      }
      
      copyDir(srcDir, destDir);
      console.log('Content directory copied to web/content');
      
      // Copy images directory
      const srcImages = join(__dirname, 'src', 'assets', 'images');
      const destImages = join(__dirname, 'web', 'assets', 'images');
      
      if (statSync(srcImages).isDirectory()) {
        copyDir(srcImages, destImages);
        console.log('Images directory copied to web/assets/images');
      }
      
      // Copy components directory
      const srcComponents = join(__dirname, 'src', 'components');
      const destComponents = join(__dirname, 'web', 'components');
      
      if (statSync(srcComponents).isDirectory()) {
        copyDir(srcComponents, destComponents);
        console.log('Components directory copied to web/components');
      }
    }
  };
}

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  build: {
    outDir: '../web',
    emptyOutDir: true,
    sourcemap: false,
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        admin: resolve(__dirname, 'src/admin/index.html'),
        privacy: resolve(__dirname, 'src/privacy.html'),
        terms: resolve(__dirname, 'src/terms.html'),
        cookies: resolve(__dirname, 'src/cookies.html'),
        charts: resolve(__dirname, 'src/charts.html')
      }
    }
  },
  plugins: [copyContentPlugin()],
  server: {
    port: 5157,
    open: false,
    fs: {
      allow: ['..']
    },
    proxy: {
      '/api': {
        target: 'http://localhost:9000',
        changeOrigin: true
      }
    }
  },
  preview: {
    port: 8057
  }
});
