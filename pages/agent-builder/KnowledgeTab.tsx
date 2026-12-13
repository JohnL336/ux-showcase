import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import LanguageRounded from '@mui/icons-material/LanguageRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import QuestionAnswerOutlined from '@mui/icons-material/QuestionAnswerOutlined'
import { SAMPLE_FILES } from './data.ts'
import type { Agent, Source } from './data.ts'
import { Section } from './parts.tsx'

type Updater = (patch: Partial<Agent> | ((a: Agent) => Partial<Agent>)) => void
type Props = { agent: Agent; update: Updater }

let nextId = 100

export default function KnowledgeTab({ agent, update }: Props) {
  const [url, setUrl] = useState('')

  // Adds a source as "Reading…" and marks it ready a moment later, like a real upload would.
  const addSource = (source: Omit<Source, 'id' | 'status'>, readyDetail?: string) => {
    const id = `s${nextId++}`
    update((a) => ({ sources: [...a.sources, { ...source, id, status: 'reading' }] }))
    window.setTimeout(() => {
      update((a) => ({
        sources: a.sources.map((s) => (s.id === id ? { ...s, status: 'ready', detail: readyDetail ?? s.detail } : s)),
      }))
    }, 1600)
  }

  const nextFile = SAMPLE_FILES.find((f) => !agent.sources.some((s) => s.name === f.name))

  const addWebsite = () => {
    const clean = url.trim().replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (!clean) return
    addSource({ kind: 'website', name: clean, detail: 'Reading pages…' }, '12 pages')
    setUrl('')
  }

  return (
    <Stack sx={{ gap: 4 }}>
      <Section title="Files" hint="Menus, FAQs, price lists, policies. Your agent answers from these.">
        <ButtonBase
          onClick={() => nextFile && addSource({ kind: 'file', ...nextFile })}
          disabled={!nextFile}
          sx={{
            width: '100%',
            border: '1.5px dashed',
            borderColor: 'divider',
            borderRadius: 2.5,
            py: 3.5,
            px: 2,
            flexDirection: 'column',
            gap: 0.5,
            bgcolor: '#FBFBFD',
            '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.light' },
            '&.Mui-disabled': { opacity: 0.6 },
          }}
        >
          <CloudUploadOutlined color="primary" />
          <Typography variant="subtitle2" component="span">{nextFile ? 'Click to upload a file' : 'All sample files added'}</Typography>
          <Typography variant="caption" color="text.secondary">
            PDF, Word or text, up to 20 MB · In this prototype, a sample file is added
          </Typography>
        </ButtonBase>
      </Section>

      <Section title="Website" hint="We read the pages and keep them up to date every week.">
        <Stack direction="row" sx={{ gap: 1 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="northsidebakery.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addWebsite()}
            slotProps={{ htmlInput: { 'aria-label': 'Website address' } }}
          />
          <Button variant="outlined" onClick={addWebsite} disabled={!url.trim()}>
            Add
          </Button>
        </Stack>
      </Section>

      <Section title={`Sources (${agent.sources.length})`}>
        {agent.sources.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            Nothing added yet. Without sources, your agent can only use its instructions.
          </Typography>
        ) : (
          <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
            {agent.sources.map((s, i) => (
              <Stack
                key={s.id}
                direction="row"
                sx={{ alignItems: 'center', gap: 1.5, px: 2, py: 1.25, borderTop: i ? '1px solid' : 'none', borderColor: 'divider' }}
              >
                {s.kind === 'file' ? <DescriptionOutlined color="action" /> : s.kind === 'answer' ? <QuestionAnswerOutlined color="action" /> : <LanguageRounded color="action" />}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap>
                    {s.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {s.detail}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={s.status === 'ready' ? 'Ready' : 'Reading…'}
                  color={s.status === 'ready' ? 'success' : 'default'}
                  variant={s.status === 'ready' ? 'filled' : 'outlined'}
                  sx={s.status === 'ready' ? { bgcolor: 'success.light', color: 'success.main' } : undefined}
                />
                <IconButton
                  size="small"
                  aria-label={`Remove ${s.name}`}
                  onClick={() => update((a) => ({ sources: a.sources.filter((x) => x.id !== s.id) }))}
                >
                  <DeleteOutlineRounded fontSize="small" />
                </IconButton>
              </Stack>
            ))}
          </Paper>
        )}
      </Section>

      <Section title="When it doesn't know">
        <Paper variant="outlined" sx={{ borderRadius: 2.5 }}>
          <ToggleRow
            title="Only answer from my sources"
            hint="Safer. It says “I don't know” instead of guessing."
            checked={agent.onlyKnowledge}
            onChange={(v) => update({ onlyKnowledge: v })}
          />
          <ToggleRow
            title="Search the web if needed"
            hint="For general questions your sources don't cover."
            checked={agent.webSearch}
            onChange={(v) => update({ webSearch: v })}
            divider
          />
        </Paper>
      </Section>

      <Alert severity="info" variant="outlined" sx={{ borderRadius: 2.5 }}>
        Try it: ask the preview “Do you have gluten-free bread?”, then upload a file and ask again.
      </Alert>
    </Stack>
  )
}

function ToggleRow({ title, hint, checked, onChange, divider }: { title: string; hint: string; checked: boolean; onChange: (v: boolean) => void; divider?: boolean }) {
  return (
    <Stack
      component="label"
      direction="row"
      sx={{ alignItems: 'center', gap: 2, px: 2, py: 1.5, cursor: 'pointer', borderTop: divider ? '1px solid' : 'none', borderColor: 'divider' }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography variant="subtitle2">{title}</Typography>
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      </Box>
      <Switch checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </Stack>
  )
}
