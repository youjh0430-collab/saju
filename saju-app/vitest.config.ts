/**
 * Role: Vitest 테스트 환경 설정
 * Key Features: jsdom 환경, React 플러그인, 경로 별칭
 * Dependencies: vitest, @vitejs/plugin-react, path
 */
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
