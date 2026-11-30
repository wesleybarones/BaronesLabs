import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** Insere o <link rel="canonical"> apenas quando VITE_SITE_URL estiver definido. */
function canonical(siteUrl: string): Plugin {
  return {
    name: 'canonical-link',
    transformIndexHtml: (html) =>
      html.replace('<!--canonical-->', siteUrl ? `<link rel="canonical" href="${siteUrl}/" />` : ''),
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    plugins: [react(), tailwindcss(), canonical(env.VITE_SITE_URL ?? '')],
    resolve: {
      alias: { '@': path.resolve(import.meta.dirname, './src') },
    },
  }
})
