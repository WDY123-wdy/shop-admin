import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import viteCompression from 'vite-plugin-compression'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    // 部署路径：GitHub Pages 项目站点用 '/shop-admin/'，本地开发用 '/'
    base: mode === 'production' ? '/shop-admin/' : '/',
    plugins: [
      vue(),
      // gzip 压缩：生产环境生成 .gz 文件，部署时配合 Nginx gzip_static 可大幅减少传输体积
      viteCompression({
        verbose: true,
        disable: false,
        threshold: 10240, // 超过 10KB 的文件才压缩
        algorithm: 'gzip',
        ext: '.gz'
      }),
      // 打包分析：构建后在项目根目录生成 stats.html，可查看各模块占比
      visualizer({
        open: false,
        filename: 'stats.html',
        gzipSize: true,
        brotliSize: true
      })
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler'
        }
      }
    },
    define: {
      __APP_ENV__: JSON.stringify(env.VITE_APP_ENV),
      __APP_TITLE__: JSON.stringify(env.VITE_APP_TITLE)
    },
    server: {
      port: 5173,
      open: true
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      minify: 'esbuild',
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          // 代码分割：将第三方库单独打包，利用浏览器缓存
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('vue') || id.includes('pinia') || id.includes('vue-router')) {
                return 'vue'
              }
              if (id.includes('element-plus') || id.includes('@element-plus')) {
                return 'element'
              }
              if (id.includes('echarts')) {
                return 'echarts'
              }
              if (id.includes('three')) {
                return 'three'
              }
              if (id.includes('xlsx')) {
                return 'xlsx'
              }
              return 'vendor'
            }
          },
          // 静态资源分类输出
          chunkFileNames: 'assets/js/[name]-[hash].js',
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: 'assets/[ext]/[name]-[hash].[ext]'
        }
      }
    }
  }
})
