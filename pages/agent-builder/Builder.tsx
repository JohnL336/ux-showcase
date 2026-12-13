import { useState } from 'react'
import Box from '@mui/material/Box'
import Breadcrumbs from '@mui/material/Breadcrumbs'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import MenuRounded from '@mui/icons-material/MenuRounded'
import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import type { Agent } from './data.ts'
import PersonaTab from './PersonaTab.tsx'
import KnowledgeTab from './KnowledgeTab.tsx'
import ShareTab from './ShareTab.tsx'
import Preview from './Preview.tsx'

const PREVIEW_W = 400
const STEPS = ['Persona', 'Knowledge', 'Share'] as const

type Props = {
  initial: Agent
  onSave: (agent: Agent) => void
  onBack: () => void
  onOpenNav: () => void
  notify: (message: string) => void
  onTested?: () => void
}

// The builder for one agent: three setup steps on the left, a live test chat on the right.
export default function Builder({ initial, onSave, onBack, onOpenNav, notify, onTested }: Props) {
  const theme = useTheme()
  const wide = useMediaQuery(theme.breakpoints.up('lg'))
  const medium = useMediaQuery(theme.breakpoints.up('md'))

  const [agent, setAgent] = useState<Agent>(initial)
  const [saved, setSaved] = useState<Agent>(initial)
  const [tab, setTab] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(false)


  const update = (patch: Partial<Agent> | ((a: Agent) => Partial<Agent>)) =>
    setAgent((a) => ({ ...a, ...(typeof patch === 'function' ? patch(a) : patch) }))

  const dirty = JSON.stringify(agent) !== JSON.stringify(saved)
  const save = () => {
    setSaved(agent)
    onSave(agent)
    notify('Changes saved')
  }
  // Leaving keeps the work: unsaved changes are saved on the way back to the list.
  const back = () => {
    if (dirty) save()
    onBack()
  }
  const discard = () => setAgent(saved)

  const done = [
    Boolean(agent.name.trim() && agent.instructions.trim()),
    agent.sources.some((s) => s.status === 'ready'),
    saved.published,
  ]

  const publish = () => {
    const next = { ...agent, published: true }
    setAgent(next)
    setSaved(next)
    onSave(next)
    notify(`${agent.name || 'Your agent'} is live`)
  }

  const preview = <Preview agent={agent} onSend={onTested} onClose={wide ? undefined : () => setPreviewOpen(false)} />

  return (
    <>
      <Box component="main" sx={{ flex: 1, minWidth: 0, height: '100%', overflowY: 'auto', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
        {/* Header and steps stay in view while the form scrolls. */}
        <Box sx={{ position: 'sticky', top: 0, zIndex: 3, bgcolor: 'background.paper' }}>
          <Stack
            direction="row"
            sx={{ alignItems: 'center', gap: 1.5, px: { xs: 2, sm: 3 }, height: 56, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}
          >
            {!medium && (
              <IconButton edge="start" aria-label="Open menu" onClick={onOpenNav}>
                <MenuRounded />
              </IconButton>
            )}
            <Breadcrumbs sx={{ flex: 1, minWidth: 0, '& ol': { flexWrap: 'nowrap' } }}>
              <Link underline="hover" color="text.secondary" component="button" onClick={back} variant="body2">
                Agents
              </Link>
              <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                {agent.name || 'Untitled agent'}
              </Typography>
            </Breadcrumbs>
            <Chip
              size="small"
              label={dirty ? 'Unsaved' : saved.published ? 'Live' : 'Draft'}
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: dirty ? 'warning.light' : saved.published ? 'success.light' : '#F0EFF4',
                color: dirty ? 'warning.main' : saved.published ? 'success.main' : 'text.secondary',
              }}
            />
            {!wide && (
              <Button variant="outlined" startIcon={<ChatBubbleOutlineRounded fontSize="small" />} onClick={() => setPreviewOpen(true)}>
                Test
              </Button>
            )}
            <Button variant="contained" onClick={() => setTab(2)} sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
              Share
            </Button>
          </Stack>

          <Box sx={{ px: { xs: 2, sm: 3 }, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="Agent setup steps" variant="scrollable" scrollButtons={false}>
              {STEPS.map((label, i) => (
                <Tab
                  key={label}
                  iconPosition="start"
                  icon={
                    done[i] ? (
                      <CheckCircleRounded sx={{ fontSize: 18, color: 'success.main' }} />
                    ) : (
                      <Box
                        component="span"
                        sx={{ width: 18, height: 18, borderRadius: '50%', border: '1.5px solid', borderColor: 'currentColor', fontSize: 11, display: 'grid', placeItems: 'center', fontWeight: 700 }}
                      >
                        {i + 1}
                      </Box>
                    )
                  }
                  label={label}
                  sx={{ gap: 0.25 }}
                />
              ))}
            </Tabs>
          </Box>
        </Box>

        <Box sx={{ flex: 1, px: { xs: 2, sm: 3 }, py: { xs: 3, sm: 4 } }}>
          <Box sx={{ maxWidth: 680, mx: 'auto' }}>
            <Typography variant="h2" component="h1" sx={{ mb: 0.5 }}>
              {['Who is your agent?', 'What should it know?', 'Share it with people'][tab]}
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 4 }}>
              {
                [
                  'Give it a name, a job and a personality. You can change everything later.',
                  'Add the documents and pages it should answer from.',
                  'Choose who can chat with it, then publish.',
                ][tab]
              }
            </Typography>
            {tab === 0 && <PersonaTab agent={agent} update={update} />}
            {tab === 1 && <KnowledgeTab agent={agent} update={update} />}
            {tab === 2 && <ShareTab agent={agent} update={update} onPublish={publish} />}
          </Box>
        </Box>

        <Paper
          square
          elevation={0}
          sx={{ position: 'sticky', bottom: 0, borderTop: '1px solid', borderColor: 'divider', px: { xs: 2, sm: 3 }, py: 1.5, zIndex: 2 }}
        >
          <Stack direction="row" sx={{ maxWidth: 680, mx: 'auto', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="body2"
              color={dirty ? 'warning.main' : 'text.secondary'}
              sx={{ flex: 1, minWidth: 0, visibility: { xs: dirty ? 'hidden' : 'visible', sm: 'visible' } }}
              noWrap
            >
              {dirty ? 'You have unsaved changes' : '✓ All changes saved'}
            </Typography>
            {dirty && (
              <>
                <Button color="inherit" onClick={discard}>
                  Discard
                </Button>
                <Button variant="outlined" onClick={save}>
                  Save
                </Button>
              </>
            )}
            {tab < 2 && (
              <Button variant="contained" endIcon={<ArrowForwardRounded />} onClick={() => setTab(tab + 1)}>
                Continue
              </Button>
            )}
          </Stack>
        </Paper>
      </Box>

      {wide ? (
        <Box
          component="aside"
          aria-label="Preview"
          sx={{ width: PREVIEW_W, flexShrink: 0, height: '100%', borderLeft: '1px solid', borderColor: 'divider', bgcolor: 'background.default' }}
        >
          {preview}
        </Box>
      ) : (
        <Drawer
          anchor="right"
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
          slotProps={{ paper: { sx: { width: { xs: '100%', sm: PREVIEW_W }, bgcolor: 'background.default' } } }}
        >
          {preview}
        </Drawer>
      )}

    </>
  )
}
