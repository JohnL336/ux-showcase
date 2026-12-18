// Starts a new SaaS prototype from templates/saas-starter. See docs/SAAS-PLAYBOOK.md.
//
//   node scripts/new-saas.mjs <id> "<Product name>" "<Exercise title>" "<One-line summary>" [--item invoice] [--items invoices] [--topic Work]
//
// Example:
//   node scripts/new-saas.mjs invoice-studio "Billfold" "Send your first invoice" "Create, send and chase an invoice in two minutes." --item invoice --topic Money
//
// It creates pages/<id>/ and src/home/tasks/<id>.txt, and adds the page to the start page
// (src/home/taskList.ts, showcase.ts, guides.ts). It refuses to overwrite anything.
// Undo: delete the two new paths and revert the three src/home files.

import { cpSync, existsSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const at = args.indexOf(`--${name}`)
  if (at === -1) return fallback
  const [, value] = args.splice(at, 2)
  return value
}
const item = flag('item', 'item')
const items = flag('items', `${item}s`)
const topic = flag('topic', 'Work')
const [id, product, title, summary] = args

if (!id || !product || !title || !summary || !/^[a-z][a-z0-9-]*$/.test(id)) {
  console.error('Usage: node scripts/new-saas.mjs <id> "<Product name>" "<Exercise title>" "<One-line summary>" [--item invoice] [--items invoices] [--topic Work]')
  console.error('<id> is lower-case with dashes, e.g. invoice-studio.')
  process.exit(1)
}

const pageDir = join(root, 'pages', id)
const briefFile = join(root, 'src', 'home', 'tasks', `${id}.txt`)
for (const p of [pageDir, briefFile]) {
  if (existsSync(p)) {
    console.error(`Already exists: ${p}. Pick another id.`)
    process.exit(1)
  }
}

const camel = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const replacements = [
  ['__CAMEL__', camel],
  ['__PRODUCT__', product],
  ['__Items__', cap(items)],
  ['__ITEMS__', items],
  ['__Item__', cap(item)],
  ['__ITEM__', item],
]
const fill = (text) => replacements.reduce((t, [from, to]) => t.split(from).join(to), text)

// 1. Copy the template and fill in the names.
cpSync(join(root, 'templates', 'saas-starter'), pageDir, { recursive: true })
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full) : [full]
  })
for (const file of walk(pageDir)) {
  writeFileSync(file, fill(readFileSync(file, 'utf8')))
  const renamed = fill(file)
  if (renamed !== file) renameSync(file, renamed)
}
renameSync(join(pageDir, 'brief.txt'), briefFile)

// 2. Register it on the start page.
const edit = (rel, change) => {
  const file = join(root, rel)
  const before = readFileSync(file, 'utf8')
  const after = change(before)
  if (after === before) throw new Error(`Could not update ${rel}. Add ${id} there by hand.`)
  writeFileSync(file, after)
}
const varName = camel
edit('src/home/taskList.ts', (s) => {
  const imports = [...s.matchAll(/^import \w+ from '\.\/tasks\/[^']+\?raw';\n/gm)]
  const last = imports.at(-1)
  s = s.slice(0, last.index + last[0].length) + `import ${varName} from './tasks/${id}.txt?raw';\n` + s.slice(last.index + last[0].length)
  const start = s.indexOf('export const exercises: Task[] = [')
  const end = s.indexOf('\n];', start)
  const number = (s.slice(start, end).match(/exercise\(\d+/g) ?? []).length + 1
  const esc = (t) => t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
  return s.slice(0, end) + `\n  exercise(${number}, '${id}', '${esc(title)}', '${esc(summary)}', ${varName}),` + s.slice(end)
})
edit('src/home/showcase.ts', (s) => {
  s = s.replace('const topicOf: Record<string, string> = {\n', `const topicOf: Record<string, string> = {\n  '${id}': '${topic}',\n`)
  // Pages listed here have no "-v2" folder (only in versions of the repo that have singleVersion).
  return s.replace(/const singleVersion = new Set\(\[/, `const singleVersion = new Set(['${id}', `)
})
edit('src/home/guides.ts', (s) => {
  const end = s.lastIndexOf('};')
  return (
    s.slice(0, end) +
    `  '${id}': [\n    'Step 1 of the guided tour: what to press first.',\n    'Step 2: the moment that shows the main idea.',\n    'Step 3: publish, share or finish.',\n  ],\n` +
    s.slice(end)
  )
})

console.log(`Created pages/${id}/ and src/home/tasks/${id}.txt, and added "${title}" to the start page.`)
console.log(`Open http://localhost:5173/pages/${id}/ (or :5175 if 5173 is taken by another session).`)
