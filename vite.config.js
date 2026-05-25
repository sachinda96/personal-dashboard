const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

module.exports = defineConfig({
  plugins: [react()],
  server: {
    port: process.env.VITE_PORT ? Number(process.env.VITE_PORT) : 3000,
    proxy: {
      '/api': `http://localhost:${process.env.SERVER_PORT || 4000}`
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  },
  publicDir: false
});
