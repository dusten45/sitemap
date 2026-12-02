import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://sites.hhajae.com',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
