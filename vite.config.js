import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // 對應 GitHub Pages 網址：https://licogao.github.io/school-pims/
  base: '/school-pims/',
});