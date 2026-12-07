import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // 部署到 GitHub Pages 时站点会落在子路径下，相对 base 才能让打包后的静态资源被正确解析
  base: './',
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    // 允许端口顺延，避免本机 5173 被占用时启动直接失败
    strictPort: false
  },
  test: {
    // 测试只覆盖 src/core 的纯逻辑，不依赖浏览器环境，用 node 更轻也更快
    environment: 'node',
    include: ['tests/**/*.spec.js']
  }
})
