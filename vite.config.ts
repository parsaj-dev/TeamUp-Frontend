/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const src = (dir: string) => path.resolve(__dirname, 'src', dir)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@styles': src('styles'),
      '@components': src('components'),
      '@fonts': src('fonts'),
      '@types': src('types'),
      '@contexts': src('contexts'),
      '@utils': src('utils'),
    },
  },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id)) return 'react'
          if (/node_modules\/(aws-amplify|@aws-amplify|@aws-sdk|@smithy|amazon-cognito-identity-js)\//.test(id)) return 'auth'
          if (/node_modules\/(@mantine\/dates|dayjs)\//.test(id)) return 'dates'
          if (/node_modules\/(@mantine|@floating-ui|react-remove-scroll|react-textarea-autosize|clsx)/.test(id)) return 'mantine'
          if (/node_modules\/@tabler\//.test(id)) return 'icons'
          return undefined
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    env: { VITE_API_BASE_URL: 'http://api.test', VITE_DEMO_EMAIL: 'demo@example.test', VITE_DEMO_PASSWORD: 'not-a-real-password' },
  },
})
