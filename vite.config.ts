import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const cseProxy = {
  '/api/cse': {
    target: 'https://www.cse.lk',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/cse/, '/api'),
    configure: (proxy: { on: (event: string, listener: (request: { removeHeader: (name: string) => void; setHeader: (name: string, value: string) => void }) => void) => void }) => {
      proxy.on('proxyReq', request => {
        request.removeHeader('origin')
        request.setHeader('referer', 'https://www.cse.lk/')
      })
    }
  }
}

export default defineConfig({ plugins: [react()], server: { proxy: cseProxy }, preview: { proxy: cseProxy } })
