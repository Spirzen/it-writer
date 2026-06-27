import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const base = process.env.IT_WRITER_BASE ?? '/';

export default defineConfig({
  base,
  plugins: [react()],
  server: {
    port: 4323,
  },
  preview: {
    port: 4323,
  },
});
