import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  base: process.env.NODE_env === 'production' ? '/react-week-6/' : '/',
  plugins: [react()],
});
