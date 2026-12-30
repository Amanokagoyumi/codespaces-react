import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import materia from './tools/materia';

// https://vitejs.dev/config/
export default defineConfig({
  // サブディレクトリに置いても動くように、相対パスで組み立てる
  base: './',
  plugins: [materia(), react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    // tools/materia.js を通したものでテストする
    server: { deps: { inline: ['@bruceblay/materia-ui'] } },
  },
});
