import { rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, 'dist-electron')

export default defineConfig(({ command }) => {
  if (command === 'build') {
    try {
      rmSync(outDir, { recursive: true, force: true })
    } catch { }
  }

  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src/renderer'),
      },
    },
    plugins: [
      react(),
      electron([
        {
          entry: path.join(__dirname, 'src/main/index.ts'),
          vite: {
            build: {
              outDir: `${outDir}/main`,
              rollupOptions: {
                external: ['better-sqlite3', 'drizzle-orm'],
              },
            },
          },
        },
        {
          entry: path.join(__dirname, 'src/preload/index.ts'),
          onstart(args) {
            args.reload()
          },
          vite: {
            build: {
              outDir: `${outDir}/preload`,
            },
          },
        },
      ]),
      renderer(),
    ],
    root: 'src/renderer',
    publicDir: 'public',
    build: {
      outDir: path.resolve(__dirname, 'dist-renderer'),
      emptyOutDir: true,
    },
    clearScreen: false,
  }
})
