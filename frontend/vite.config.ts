import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'API_PROXY_TARGET')
  return {
    base: '/',
    plugins: [react()],
    server: { proxy: { '/api': env.API_PROXY_TARGET || 'http://localhost:3001' } },
  }
})
