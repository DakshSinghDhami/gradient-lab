import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3410,
    host: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
