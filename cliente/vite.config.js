import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Todo lo que empieza con /api se lo pasa al servidor Express
    proxy: { '/api': 'http://localhost:3000' },
  },
});
