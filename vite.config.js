import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// TNGIS rejects tile requests unless they carry its own Referer header, so we
// proxy cadastral tile requests through the dev/preview server and inject it.
const cadastralTileProxy = {
  '/tngis-cadastral': {
    target: 'https://tngis.tn.gov.in',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/tngis-cadastral/, '/data/xyz_tiles/cadastral_xyz'),
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq) => {
        proxyReq.setHeader('Referer', 'https://tngis.tn.gov.in/')
      })
    },
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: cadastralTileProxy,
  },
  preview: {
    proxy: cadastralTileProxy,
  },
})
