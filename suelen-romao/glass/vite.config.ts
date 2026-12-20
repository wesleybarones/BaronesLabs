import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Ilha de vidro líquido do site da Suelen: gera um único arquivo, /vidro/glass.js,
// que o main.js carrega depois que a página termina de abrir.
export default defineConfig({
  plugins: [tailwindcss(), react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: '../vidro',
    emptyOutDir: true,
    target: 'es2020',
    cssCodeSplit: false,
    minify: true,
    rolldownOptions: {
      input: 'src/island.tsx',
      output: { entryFileNames: 'glass.js', chunkFileNames: 'glass-[name]-[hash].js' },
    },
  },
})
