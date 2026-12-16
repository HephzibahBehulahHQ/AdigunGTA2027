import {defineConfig} from 'vite';
export default defineConfig({
  root: 'web',
  publicDir: '../public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {output: {manualChunks: {three: ['three']}}}
  }
});
