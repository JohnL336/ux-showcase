import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { readyIds } from './src/home/readyIds.ts'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const pagesFolder = page('pages')

// Adds a thin strip above every solution page, without editing the pages: "← Back to the task".
// The finished version of a task lives in a folder named like the task plus "-v3" (pages/meeting-v3).
function backToTask(): Plugin {
  // Pages that are another version of the same task.
  const sameTask: Record<string, string> = { 'learning-first': 'learning' }
  let base = '/'
  return {
    name: 'back-to-task',
    configResolved(config) {
      base = config.base
    },
    transformIndexHtml(_html, context) {
      const folder = context.path.match(/\/pages\/([^/]+)\//)?.[1]
      if (!folder) return []
      const first = folder.replace(/-v\d+$/, '')

      return [
        {
          tag: 'nav',
          attrs: { style: 'display:flex;padding:8px 16px;background:#212121;font:14px/20px system-ui,sans-serif' },
          children: [
            {
              tag: 'a',
              attrs: { href: `${base}?task=${sameTask[first] ?? first}`, style: 'color:#fff;text-decoration:none' },
              children: '← Back to the task',
            },
          ],
          injectTo: 'body-prepend',
        },
      ]
    },
  }
}

// Only the finished pieces (src/home/readyIds.ts) are built and put online. The other pages stay on your
// computer (localhost shows them all) until their id is added to that list.
const pageInputs = Object.fromEntries(
  readdirSync(pagesFolder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(`${pagesFolder}/${entry.name}/index.html`))
    .filter((entry) => readyIds.includes(entry.name.replace(/-v\d+$/, '')))
    .map((entry) => [entry.name, page(`pages/${entry.name}/index.html`)]),
)

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react(), backToTask()],
  // Online (GitHub Pages) the site lives at /ux-showcase/. On your computer it stays at the top.
  base: command === 'build' ? '/ux-showcase/' : '/',
  build: {
    // Every page is built, not only the main one.
    rollupOptions: {
      input: { main: page('index.html'), ...pageInputs },
    },
  },
}))
