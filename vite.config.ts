/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

// 僅在 production build 注入 CSP（開發模式的 HMR 需要 inline script）
const csp: Plugin = {
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml(html) {
    const policy = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "img-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'none'",
    ].join('; ')
    return html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
  },
}

// GitHub Pages 子路徑：https://cc-rkive.github.io/calculus-lab/
export default defineConfig({
  base: '/calculus-lab/',
  plugins: [react(), tailwindcss(), csp],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/mathjs') || id.includes('node_modules/decimal.js') || id.includes('node_modules/fraction.js') || id.includes('node_modules/complex.js')) return 'mathjs'
          if (id.includes('node_modules/katex')) return 'katex'
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
  },
})
