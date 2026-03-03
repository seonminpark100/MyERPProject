// vite.config.js

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8586', changeOrigin: true },

      '/myLoginAction.do': { target: 'http://localhost:8586', changeOrigin: true },
      '/logout': { target: 'http://localhost:8586', changeOrigin: true },
      '/check-login-status': { target: 'http://localhost:8586', changeOrigin: true },
    }
  }
})