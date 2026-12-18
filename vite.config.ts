import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { readyIds } from './src/home/readyIds.ts'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const pagesFolder = page('pages')

// Adds a thin strip above every solution page, without editing the pages:
// "Back to the task" on the left and, when there are more versions, "V1  V2  V3" links on the right.
// Later versions live in folders named like the first one plus "-v2" or "-v3" (pages/meeting-v2).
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
      const later = [2, 3]
        .map((n) => ({ label: `V${n}`, path: `${first}-v${n}` }))
        .filter((v) => existsSync(`${pagesFolder}/${v.path}/index.html`))
      // Only versions that still exist are listed; with one left there is no strip of versions.
      const versions = [{ label: 'V1', path: first }, ...later].filter((v) => existsSync(`${pagesFolder}/${v.path}/index.html`))

      const back = {
        tag: 'a',
        attrs: { href: `${base}?task=${sameTask[first] ?? first}`, style: 'color:#fff;text-decoration:none' },
        children: '← Back to the task',
      }
      const version = (label: string, path: string, active: boolean) => ({
        tag: 'a',
        attrs: {
          href: `${base}pages/${path}/`,
          ...(active ? { 'aria-current': 'page' } : {}),
          style: `color:${active ? '#212121' : '#fff'};background:${active ? '#fff' : 'transparent'};text-decoration:none;font-weight:600;padding:2px 12px;border-radius:12px`,
        },
        children: label,
      })

      return [
        {
          tag: 'nav',
          attrs: {
            style: 'display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 16px;background:#212121;font:14px/20px system-ui,sans-serif',
          },
          children: versions.length > 1
            ? [back, { tag: 'span', attrs: { style: 'display:flex;gap:4px' }, children: versions.map((v) => version(v.label, v.path, v.path === folder)) }]
            : [back],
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
