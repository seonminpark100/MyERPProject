// vite.config.js

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // '/api'로 시작하는 요청은 모두 target으로 프록시됩니다.
      '/api': {
        // 백엔드 서버 주소
        target: 'http://localhost:8586',
        // 실제 요청 시 Host 헤더를 target의 것으로 변경
        changeOrigin: true,
        // 요청 경로에서 '/api'를 제거하고 전달
        // rewrite: (path) => path.replace(/^\/api/, ''),
      }
    }
  }
})