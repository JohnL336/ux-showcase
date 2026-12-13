import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Snackbar from '@mui/material/Snackbar'
import Button from '@mui/material/Button'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { blankAgent, initialAgents, initialConversations, needsAttention } from './data.ts'
import type { Agent, AgentRecord, Conversation, Template } from './data.ts'
import Sidebar from './Sidebar.tsx'
import type { Section, SetupStep } from './Sidebar.tsx'
import ConversationsPage from './Conversations.tsx'
import Onboarding from './Onboarding.tsx'
import AgentsList from './AgentsList.tsx'
import Builder from './Builder.tsx'

const SIDEBAR_W = 232
let nextId = 1

type Toast = { message: string; undo?: () => void }

export default function App() {
  const theme = useTheme()
  const medium = useMediaQuery(theme.breakpoints.up('md'))

  const [agents, setAgents] = useState<AgentRecord[]>(initialAgents)
  // Which agent is open in the builder. null shows the list.
  const [openId, setOpenId] = useState<string | null>(null)
  const [section, setSection] = useState<Section>('agents')
  // The prototype opens on the first-run setup, like a brand-new account would.
  const [onboarding, setOnboarding] = useState(true)
  // Setup checklist in the sidebar, ticked off by what the person actually does.
  const [progress, setProgress] = useState({ created: false, knowledge: false, tested: false, published: false })
  const [lastCreated, setLastCreated] = useState<string | null>(null)
  const mark = (key: keyof typeof progress) => setProgress((p) => (p[key] ? p : { ...p, [key]: true }))
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations)
  const [navOpen, setNavOpen] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)

  // The site adds a "Back to the task" strip above the page. The app fills the rest of the
  // window and scrolls inside, so the sidebar and preview are always fully visible.
  const rootRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)
  useLayoutEffect(() => setOffset(rootRef.current?.offsetTop ?? 0), [])

  const notify = (message: string, undo?: () => void) => setToast({ message, undo })

  // When the screen changes, move focus to its heading so keyboard and screen reader users
  // land at the top of the new content instead of on a button that no longer exists.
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

  const create = (template?: Template) => {
    const id = `new${nextId++}`
    const agent: Agent = { ...blankAgent, ...template?.agent, color: template?.color ?? blankAgent.color }
    setAgents((list) => [{ id, agent, chatsThisWeek: 0, edited: 'Just created' }, ...list])
    setOpenId(id)
    setLastCreated(id)
    mark('created')
    setSection('agents')
    setNavOpen(false)
  }

  const saveAgent = (id: string, agent: Agent) => {
    setAgents((list) => list.map((r) => (r.id === id ? { ...r, agent, edited: 'Edited just now' } : r)))
    if (agent.sources.some((s) => s.status === 'ready')) mark('knowledge')
    if (agent.published) mark('published')
  }

  const duplicate = (id: string) => {
    const source = agents.find((r) => r.id === id)
    if (!source) return
    const copy: AgentRecord = {
      id: `copy${nextId++}`,
      agent: { ...source.agent, name: `${source.agent.name} (copy)`, published: false, visibility: 'private' },
      chatsThisWeek: 0,
      edited: 'Just created',
    }
    setAgents((list) => {
      const at = list.findIndex((r) => r.id === id)
      return [...list.slice(0, at + 1), copy, ...list.slice(at + 1)]
    })
    notify(`Duplicated ${source.agent.name || 'agent'}`)
  }

  // Deleting is undoable for a few seconds instead of asking "Are you sure?" first.
  const remove = (id: string) => {
    const before = agents
    const gone = agents.find((r) => r.id === id)
    setAgents((list) => list.filter((r) => r.id !== id))
    notify(`Deleted ${gone?.agent.name || 'agent'}`, () => setAgents(before))
  }

  const steps: SetupStep[] = [
    { label: 'Create your first agent', done: progress.created },
    { label: 'Add something it can read', done: progress.knowledge },
    { label: 'Ask it a question in the preview', done: progress.tested },
    { label: 'Publish it', done: progress.published },
  ]

  const open = agents.find((r) => r.id === openId)

  const rate = (id: string, rating: Conversation['rating']) =>
    setConversations((list) => list.map((c) => (c.id === id ? { ...c, rating } : c)))

  // Teaching an answer saves it as a source on the agent and clears the conversation's flag.
  const teach = (id: string, question: string, answer: string) => {
    const conv = conversations.find((c) => c.id === id)
    if (!conv) return
    setConversations((list) => list.map((c) => (c.id === id ? { ...c, taught: answer } : c)))
    setAgents((list) =>
      list.map((r) =>
        r.id === conv.agentId
          ? {
              ...r,
              agent: {
                ...r.agent,
                sources: [...r.agent.sources, { id: `t${nextId++}`, kind: 'answer', name: question, detail: `Answer you wrote: ${answer}`, status: 'ready' }],
              },
            }
          : r,
      ),
    )
    mark('knowledge')
    notify('Answer saved to the agent’s knowledge')
  }

  const finishOnboarding = (agent: Agent, next: 'builder' | 'list') => {
    const id = `ob${nextId++}`
    setAgents((list) => [{ id, agent, chatsThisWeek: 0, edited: 'Just created' }, ...list])
    setLastCreated(id)
    mark('created')
    if (agent.sources.length) mark('knowledge')
    setSection('agents')
    setOpenId(next === 'builder' ? id : null)
    setOnboarding(false)
    notify(`${agent.name} is ready`)
  }

  const openAgent = (id: string) => {
    setOpenId(id)
    setSection('agents')
  }

  const sidebar = (
    <Sidebar
      steps={steps}
      current={section}
      attention={conversations.filter(needsAttention).length}
      onNavigate={(next) => {
        setSection(next)
        setOpenId(null)
        setNavOpen(false)
      }}
      onNewAgent={() => create()}
      // Takes you to the next step: the setup questions, or the agent you made.
      onGettingStarted={() => {
        setNavOpen(false)
        const target = agents.find((r) => r.id === lastCreated)
        if (!progress.created || !target) {
          setOnboarding(true)
        } else {
          setSection('agents')
          setOpenId(target.id)
        }
      }}
    />
  )

  return (
    <Box ref={rootRef} sx={{ display: 'flex', height: `calc(100dvh - ${offset}px)`, overflow: 'hidden', bgcolor: 'background.default' }}>
      {onboarding ? (
        <Box sx={{ flex: 1, minWidth: 0, height: '100%' }}>
          <Onboarding onFinish={finishOnboarding} onSkip={() => setOnboarding(false)} />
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

      {onboarding ? null : section === 'conversations' ? (
        <ConversationsPage
          conversations={conversations}
          agents={agents}
          showMenuButton={!medium}
          onOpenNav={() => setNavOpen(true)}
          onRate={rate}
          onTeach={teach}
          onOpenAgent={openAgent}
        />
      ) : open ? (
        <Builder
          key={open.id}
          initial={open.agent}
          onSave={(agent) => saveAgent(open.id, agent)}
          onBack={() => setOpenId(null)}
          onOpenNav={() => setNavOpen(true)}
          notify={notify}
          onTested={() => mark('tested')}
        />
      ) : (
        <AgentsList
          agents={agents}
          showMenuButton={!medium}
          onOpenNav={() => setNavOpen(true)}
          onOpen={setOpenId}
          onCreate={create}
          onDuplicate={duplicate}
          onDelete={remove}
        />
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
              sx={{ color: '#C9C1FF' }}
            >
              Undo
            </Button>
          )
        }
      />
    </Box>
  )
}
