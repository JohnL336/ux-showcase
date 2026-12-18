import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Snackbar from '@mui/material/Snackbar'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { blankItem, initialItems } from './data.ts'
import type { Item, ItemRecord, Template } from './data.ts'
import Sidebar from './Sidebar.tsx'
import type { Section, SetupStep } from './Sidebar.tsx'
import ListPage from './ListPage.tsx'
import DetailPage from './DetailPage.tsx'
import ActivityPage from './ActivityPage.tsx'
import Onboarding from './Onboarding.tsx'

// App shell for __PRODUCT__. Holds all state; screens get data + callbacks only.
// Already solved here (keep it): the strip offset, sidebar ↔ drawer, focus on screen change,
// toast with undo, and a setup checklist driven by what the person actually does.

const SIDEBAR_W = 232
let nextId = 1

type Toast = { message: string; undo?: () => void }

export default function App() {
  const theme = useTheme()
  const medium = useMediaQuery(theme.breakpoints.up('md'))

  const [items, setItems] = useState<ItemRecord[]>(initialItems)
  // Which item is open in the editor. null shows the list.
  const [openId, setOpenId] = useState<string | null>(null)
  const [section, setSection] = useState<Section>('items')
  // Set to true once Onboarding.tsx is designed, so the prototype opens like a new account.
  const [onboarding, setOnboarding] = useState(false)
  const [progress, setProgress] = useState({ created: false, described: false, published: false })
  const mark = (key: keyof typeof progress) => setProgress((p) => (p[key] ? p : { ...p, [key]: true }))
  const [navOpen, setNavOpen] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  // The site adds a "Back to the task" strip above the page. The app fills the rest of the
  // window and scrolls inside, so the sidebar is always fully visible.
  const rootRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)
  useLayoutEffect(() => setOffset(rootRef.current?.offsetTop ?? 0), [])

  const notify = (message: string, undo?: () => void) => setToast({ message, undo })

  // When the screen changes, move focus to its h1 so keyboard and screen reader users land
  // at the top of the new content. Every screen must render exactly one h1 inside <main>.
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const frame = requestAnimationFrame(() => {
      const heading = rootRef.current?.querySelector<HTMLElement>('main h1')
      if (!heading) return
      heading.setAttribute('tabindex', '-1')
      heading.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [section, openId, onboarding])

  const add = (item: Item) => {
    const id = `new${nextId++}`
    setItems((list) => [{ id, item, edited: 'just now', activity: 0 }, ...list])
    mark('created')
    return id
  }

  const create = (template?: Template) => {
    const id = add({ ...blankItem, ...template?.item })
    setOpenId(id)
    setSection('items')
    setNavOpen(false)
  }

  const save = (id: string, item: Item) => {
    setItems((list) => list.map((r) => (r.id === id ? { ...r, item, edited: 'just now' } : r)))
    if (item.description.trim()) mark('described')
    if (item.status === 'live') mark('published')
  }

  // Deleting is undoable for a few seconds instead of asking "Are you sure?" first.
  // Wire it to a card menu when the list needs one.
  const remove = (id: string) => {
    const before = items
    const gone = items.find((r) => r.id === id)
    setItems((list) => list.filter((r) => r.id !== id))
    notify(`Deleted ${gone?.item.name || '__ITEM__'}`, () => setItems(before))
  }
  void remove

  const steps: SetupStep[] = [
    { label: 'Create your first __ITEM__', done: progress.created },
    { label: 'Describe it', done: progress.described },
    { label: 'Publish it', done: progress.published },
  ]

  const open = items.find((r) => r.id === openId)

  const sidebar = (
    <Sidebar
      steps={steps}
      current={section}
      onNavigate={(next) => {
        setSection(next)
        setOpenId(null)
        setNavOpen(false)
      }}
      onNew={() => create()}
      onGettingStarted={() => {
        setNavOpen(false)
        if (!progress.created) create()
        else setOpenId(items[0]?.id ?? null)
      }}
    />
  )

  return (
    <Box ref={rootRef} sx={{ display: 'flex', height: `calc(100dvh - ${offset}px)`, overflow: 'hidden', bgcolor: 'background.default' }}>
      {onboarding ? (
        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
          <Onboarding
            onSkip={() => setOnboarding(false)}
            onFinish={(item) => {
              setOpenId(add(item))
              setOnboarding(false)
              notify(`${item.name} is ready`)
            }}
          />
        </Box>
      ) : medium ? (
        <Box component="nav" aria-label="Main" sx={{ width: SIDEBAR_W, flexShrink: 0, height: '100%', overflowY: 'auto', overflowX: 'hidden', borderRight: '1px solid', borderColor: 'divider' }}>
          {sidebar}
        </Box>
      ) : (
        <Drawer open={navOpen} onClose={() => setNavOpen(false)} slotProps={{ paper: { sx: { width: SIDEBAR_W, bgcolor: 'background.default' } } }}>
          {sidebar}
        </Drawer>
      )}

      {onboarding ? null : section === 'activity' ? (
        <ActivityPage showMenuButton={!medium} onOpenNav={() => setNavOpen(true)} />
      ) : open ? (
        <DetailPage key={open.id} initial={open.item} onSave={(item) => save(open.id, item)} onBack={() => setOpenId(null)} onOpenNav={() => setNavOpen(true)} notify={notify} />
      ) : (
        <ListPage items={items} showMenuButton={!medium} onOpenNav={() => setNavOpen(true)} onOpen={setOpenId} onCreate={create} />
      )}

      <Snackbar
        key={toast?.message}
        open={Boolean(toast)}
        autoHideDuration={toast?.undo ? 5000 : 2500}
        onClose={(_, reason) => reason !== 'clickaway' && setToast(null)}
        message={toast?.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={
          toast?.undo && (
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                toast.undo?.()
                setToast(null)
              }}
            >
              Undo
            </Button>
          )
        }
      />
    </Box>
  )
}
