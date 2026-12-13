import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Adds a thin "Back to the task" strip above every solution page, without editing the pages.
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
      return [
        {
          tag: 'nav',
          attrs: { style: 'padding:8px 16px;background:#212121;font:14px/20px system-ui,sans-serif' },
          children: [
            {
              tag: 'a',
              attrs: { href: `${base}?task=${sameTask[folder] ?? folder}`, style: 'color:#fff;text-decoration:none' },
              children: '← Back to the task',
            },
          ],
          injectTo: 'body-prepend',
        },
      ]
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react(), backToTask()],
  // Online (GitHub Pages) the site lives at /mui-record/. On your computer it stays at the top.
  base: command === 'build' ? '/mui-record/' : '/',
  build: {
    // Every page is built, not only the main one.
    rollupOptions: {
      input: {
        main: page('index.html'),
        booking: page('pages/booking/index.html'),
        library: page('pages/library/index.html'),
        dinner: page('pages/dinner/index.html'),
        returns: page('pages/returns/index.html'),
        meeting: page('pages/meeting/index.html'),
        coworking: page('pages/coworking/index.html'),
        subscription: page('pages/subscription/index.html'),
        expenses: page('pages/expenses/index.html'),
        access: page('pages/access/index.html'),
        delivery: page('pages/delivery/index.html'),
        calendar: page('pages/calendar/index.html'),
        payment: page('pages/payment/index.html'),
        flight: page('pages/flight/index.html'),
        budget: page('pages/budget/index.html'),
        appointments: page('pages/appointments/index.html'),
        learning: page('pages/learning/index.html'),
        'learning-first': page('pages/learning-first/index.html'),
        'agent-builder': page('pages/agent-builder/index.html'),
      },
    },
  },
}))
