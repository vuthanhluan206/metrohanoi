import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mkcert from 'vite-plugin-mkcert';
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectDirectory = basename(fileURLToPath(new URL('..', import.meta.url)))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    mkcert()
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1',
        changeOrigin: true,
        rewrite: (path) => {
          const normalizedPath = path.replace(/^\/api\/api(?=\/|$)/, '/api')
          return `/${projectDirectory}/backend${normalizedPath}`
        },
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyRequest, request) => {
            const authorization = request.headers.authorization
            if (authorization) {
              proxyRequest.setHeader('Authorization', authorization)
            }
          })
        }
      }
    }
  }
})